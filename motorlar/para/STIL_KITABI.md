# Para stili: stil kitabı

Kâğıt kuklalı para hikâyesi stili. Kaynağı Paper Billions kanalı: en çok izlenen üç videosu kare kare ölçüldü
(`olcumler/README.md`). Bu kitaptaki her kural ya o ölçülerden ya da örnek filmi ölçüp düzeltirken öğrendiklerimizden geliyor.

Kural: **stilin dilini al, kanalın sahnelerini alma.** Neyin alınmayacağı en sonda, "Asla alma" bölümünde.

Örnek film: `stories/laleden-yapay-zekaya/` (88,6 sn), bitmiş hâli `ornek/laleden-yapay-zekaya.mp4`.

---

## Kare

- 16:9, 1920 × 1080, 30 kare/sn.
- Her kare zamanın fonksiyonu. Saat yok, `Math.random()` yok; rastgelelik `rng(seed)` ile. Herhangi bir kare tek başına,
  herhangi bir sırada çizilebilmeli.
- Animasyon her karede, ara kareli ve yumuşak. Referansta "ikişerli" (aynı pozun iki kare durması) %1'in altında.

## Işık ve zemin

- **Karanlık açıl.** Referansın açılışlarında zeminin %42–100'ü koyu, en çok izlenen videonun dörtte üçü gece.
  İlk 20 saniyede parlaklık ortancası 0,14–0,66; gece sahnelerinde 0,05–0,3.
- **Sahne başına tek baskın, sıcak ışık:** bir mum, bir lamba, bir pencere, parlayan bir nesne. Gerisi gölgede kalır.
- **Kahraman nesne parlar.** Çoğu sahnenin merkezinde ışık saçan bir nesne var. Bizde bu, kehribar rengi parlayan lale soğanı
  ve devreleri lale yapraklarından oluşan çip (`kit.js`: `bulbPaint`, `chipPaint`).
- Parıltı için nesnenin rengi 1'in üstüne çıkar (`material.color.setScalar(1.3–2)`) ya da toplanır (additive) bir kart olur.
  `look.bloomAt` ,95 (şablon ve örnek film; motorun kendi varsayılanı ,9): yalnız 1'e yakın renkler parlar.
- **Köşeler kararır:** vinyet köşe/orta oranı referansta 0,33–1,10, açılışlarda 0,44–0,67.
- **Hafif film greni:** referansta ×1000 ölçeğiyle 0,9–2,0.
- **Gece hep gece olmasın.** Referansın üç videosundan ikisinde sahnelerin yarıdan fazlası aydınlık. Örnek filmin ikinci
  yarısı bu yüzden gündüz:

| ışık | parlaklık ortancası | nasıl |
|---|---|---|
| gündüz | ,45–,65 | boyalı gök, yumuşak sıcak-beyaz güneş parıltısı (konturlu güneş diski yok), bulut, kısa gölge; `bloomAt` ≥ 1,1, vinyet ,25–,35 |
| ara ışık | ,28–,45 | alçak sıcak güneş ve uzun yumuşak gölge (boyalı gölge kartları); ya da tek parlak pencere; ya da kapalı kış: serin gri-mavi, sert gölge yok |
| akşamüstü | ,15–,3 | turuncudan mora gök, sıcak pencereler, ilk fenerler |

## Renkler

`engine/src/kit.js` içindeki `PAL`:

| ad | renk | nerede |
|---|---|---|
| `amber` | `#ffb648` | kahraman parıltı, bölüm kartının numarası |
| `amberHot` | `#ffe2a0` | parıltının çekirdeği |
| `amberDeep` | `#e07a1c` | parıltının kenarı |
| `tulip` | `#d8453a` | vurgu rengi: lale, mühür |
| `tulipDark` | `#8e2420` | koyu vurgu |
| `night` | `#141a2e` | gece zemini |
| `nightDeep` | `#0b0e1a` | en koyu gece |
| `ink` | `#1b1411` | kontur, kol ve bacak çizgisi |
| `paper` / `paperDark` | `#eadcbe` / `#c9b58e` | eski kâğıt, senet |
| `kraft` | `#c49a62` | ipli kâğıt etiket |
| `wood` / `woodDark` | `#5a3a24` / `#33200f` | masa, kiriş |
| `candle` | `#ffcf7a` | mum ışığı |
| `cream` | `#f3ead8` | yazı kartının yazısı, bölüm başlığı |
| `steel` | `#3a4458` | bugünün dünyası (veri merkezi) |
| `screen` | `#ffd08a` | ekran ışığı |

- **Yeşil parıltı yok.** Referansın imzası yeşil bir çip parıltısı; bizim imzamız kehribar. Yeşil yalnız bitkilerde var:
  yaprak, sap, çim, çit.
- Kendi filminde kendi imza rengini seç ve onu yalnız kahraman nesnede kullan.
- Sıcak tonların payı referansta bütün filmde %18–24. Örnek filmde daha yüksek (%41–51): bunu bilerek bıraktık.

## Yüzey

- **Dolgular düz değil.** Referansta dolguların üçte biri ile üçte ikisi arasında yumuşak ışık geçişi var. Kit'in boyacıları
  (`paperTex`, `woodTex`, `chalkTex`, `glowTex`) doku ve geçişle boyar.
- **Setler dolu:** bir odada 10–20 eşya. Boş bir oda bu stilde yarım görünür.
- **3D bir baharat.** Gerçek 3D yalnız referansın en çok izlenen videosunda var: karelerin %5'i, ama ilk 50 saniyenin yaklaşık
  11 saniyesi. Açılışta 1–2 kısa 3D plan (toplam ~5–10 sn) yeter.
  - Alçak poligonlu toon nesneler: `MeshToonMaterial` ve 3 basamaklı ışık, düz renkler, koyu kontur.
  - Işıklı pencereler kendi ışığıyla parlar (emissive). Odak bulanıklığı (`look.coc` 6–14) ve parıltı var.
  - Fonlar çoğu zaman düz 2D boyalı kart olarak kalır.
  - **Karakterler 3D setin içinde bile düz 2D kart.** 3D insan yapma.

## Kuklalar

Kukla kadrosu `engine/src/kukla.js` içinde. Biçim, referans karelerinin yanına konup altı noktada düzeltildi:

1. **Kollar ve bacaklar tek bir ince siyah çizgi.** Kol yok, kollu ceket yok, ayakkabı yok, eldiven el yok. Kolun ucunda üç
   küçük çubuk parmak (`fingers`).
2. **Gövde dik duran bir yumurta:** üstü dar ve kafanın altında, altı yuvarlak ve geniş. Yumurtanın alt beşte biri pantolon
   bandı. Boyun yok.
3. **Kulak yok, burun yok.**
4. **Kaş herkeste aynı biçim:** ince bir yay. Yalnız rengi değişir (saçtan).
5. **Her gözün iki yanında ikişer kısa ince çizgi.**
6. **Yüzler krem ile beyaz arası.** Referansta ölçülen yüz renkleri `#f9e9d9`, `#fae8d8`, `#f6f4ef`. Kalabalıkta birkaç daha
   sıcak ve koyu ton var.

Ve bir yedinci: **yüz sahnenin ışığını alır** (`pose.light`). Beyaz yüzler mum ışığında fazla parlıyordu; artık mumlu sahnede
yüz sıcak, gündüz krem kalıyor.

Ölçüler ve kullanım:
- Ayakta bir yetişkin kartı `h ≈ 1,75` dünya birimi. Gerçek ölçekli 3D sokakta `h ≈ 2,2`.
- Kafa yarıçapı R birim alınır: ayak 0, kalça −1,3, kol kökü −2,45, gövde tepesi −2,95, kafa merkezi −4,05. Boştaki el yaklaşık [±,95, −1,2].
- Kimlik üç işaretten gelir: şapka, yaka, saç ya da sakal. Dönem kıyafeti yeni bir çizim değil, bir `spec`.
- Elde tutulan nesneler siyah çizgilerle çizilir, ten rengi şekillerle değil.
- **Yakın plan nadir.** Tepkiler bile setin içinde, orta planda. Yakın plan yalnız birini isim etiketiyle tanıtırken.
- Konuşan kukla ağzını açıp kapar (`talk`), göz kırpar (`blink`), hafifçe sallanır ve tepki verir.
- **Asla referansın karakterlerini çizme.** Kadroyu kendi hikâyene göre kur: mahallenin bakkalı, köşedeki simitçi.

## Kamera

- **Kamera hiç durmaz.** Referansta saniyelerin %90–100'ünde görüntü hareket ediyor.
- Ama ölçü kameranın zamanın kabaca üçte birinde "sabit" olduğunu söylüyor (açılışta %22–34, sonra %32–41). İkisi birden
  doğru, çünkü **"sabit" aslında çok yavaş bir kayma**: saniyede %1,2'den az zoom, genişliğin %1,5'inden az yana kayma.
  Bir planın hareketini yavaşlatmak için `story.js` içinde o plana `calm: ,12–,25` ver.
- Hareket payları (bir anda birden fazlası olabilir): itme %40–50, yana kayma %32–50, geri çekilme %12–22. En çok itme var.
- Hareketler yumuşak (smootherstep). Ani zoom, sarsıntı, ileri-geri yoyo yok.
- 1,2–2 saniyelik bir planda hareket açıkça görünür ama sakindir.

## Kurgu

**Açılışın iskeleti** referansın üç videosunda da aynı:

| zaman | ne oluyor |
|---|---|
| 0–2 sn | Selamsız, doğrudan bir sahne: bir kişi, parlayan bir nesne, bir tuhaflık |
| 1,5–8 sn | 1. yazı kartı: anlatılan cümlenin vurucu kısmı |
| 6–20 sn | Her cümleye bir resim; plan başına 1–3 sn |
| ~20–24 sn | 2. yazı kartı: gizem ya da ters köşe |
| 22–33 sn | Skeç: iki üç seslendirilmiş replik; set sabit, şaka karakterlerde |
| 30–35 sn | 3. yazı kartı: vaat |
| 35–48 sn | "Bu, şunun hikâyesi" ve 1. bölüme köprü |
| 42–49 sn | Bölüm kartı |

- **Kesme hızı:** ilk 20 saniyede 7–12 değişim (plan ortancası 1,4–2,0 sn), sonraki 30 saniyede 10–15 değişim (1,7–2,8 sn).
- **Geçişler:** değişimlerin üçte ikisi sert kesme. Gerisi akan geçiş: hareket bulanıklıklı hızlı kaydırma (`in: 'whip'`) ya
  da aşağı dalış (`in: 'dive'`), 0,3–0,4 sn. Sahnenin kamerası o anda zaten o yöne gidiyor olmalı.
- **Bölünmüş ekran** iki dönemi yan yana koymak için iyi: örnek filmde 1637 ve 2026 aynı cümleyi söylüyor.

## Yazı kartları

- Siyah ekran, krem yazı, el yazısı yazı tipi (`typeCard`). Anlatılan cümlenin **vurucu kısmı** harf harf yazılır.
- Yazılma 1,2–1,5 sn, yazı bitince 0,5–0,6 sn bekler, gider. Kart ~2 sn sürer.
- 14–18 saniyede bir gelir; filmin %7–12'si kart.
- Örnek: anlatıcı "Anlatılana göre fiyatı: kanal kıyısında bir ev." derken kart "Fiyatı: bir ev." yazar.
- **Bölüm kartı** yazılmaz, birden çıkar ve ~2,1 sn durur (`chapterCard`): küçük kehribar "1. BÖLÜM", altında büyük başlık.
  Filmin tek sessiz anı onun çevresinde.

## Ekranda yazı

Referansın karelerinin %65–92'sinde bir yazı var: isim, fiyat, tarih, sayı, cümle. Bizim araçlarımız:

- **İsim etiketi:** yırtık krem kâğıt şerit ve kırmızı mühür (`nameLabel`).
- **İpli kâğıt etiket:** kraft kâğıt, iple bağlı (`hangTag`). Tarih, yer, fiyat için.
- **Belge yakın planı:** senet, mühür, imza. Rakam ya da söz ekranda belge olarak durur.
- **Para bir nesne.** Grafik yerine el değiştiren bir nesne ve artan bir sayaç.
- **Grafik gerekiyorsa** onu hikâyenin dünyasından bir nesneye çevir. Örnek filmde fiyat artışı, pencere önünde dört cam vazo:
  Kasım 1636'dan Şubat 1637'ye. Sor: "Benim hikâyemin içinde bu rakamı hangi nesne gösterebilir?"
- **Harita gerekiyorsa** sade tut ve üstüne tek bir hareket koy. Örnek filmde lalenin yolu, bir laleden sap olarak İstanbul'dan
  Viyana'ya, oradan Leiden'e uzanıyor.

## Ses

- **Anlatım duvardan duvara:** sürenin %85–98'i. Tek sessizlik bölüm kartında; orada ses ~7–10 dB düşer.
- **Müzik hep altta.** Temposu bölümden bölüme değişir (referansta 86–139 vuruş/dk).
- **Ses yüksekliği** −14,5 LUFS, ses aralığı hedefi ~3 LU (referans 2–3; `mix.py` bunu zorlamaz, ölç), gerçek tepe −3 dBTP.
- **Skeçte karakterler ayrı seslerle konuşur.** Örnek filmde tek bir anlatıcı sesinin perdesi kaydırıldı: alıcı ×1,19 (ince),
  satıcı ×0,84 (kalın), yatırımcı ×0,92 (`voice/ses.json`).
- **Efektler tonal:** zil, tahta, çan, alçak darbe. Uzun gürültü yatakları ve hışırtılar yok; gürültü yalnız 30 ms'den kısa
  vuruşlarda.

## Yazı tipleri

Kit Windows'un ve Office'in yazı tiplerini kullanıyor: Segoe Print (yazı kartı), Segoe Script (isim etiketi), Ink Free
(etiket), Bahnschrift (küçük başlık), Georgia, Bookman Old Style. Bunlar pakette yok, dağıtılamaz.

- Windows'ta olduğu gibi çalışır.
- macOS ve Linux'ta tarayıcı yerine başka bir yazı tipi koyar; görünüm değişir.
- Kendi yazı tipini kullanmak için `kit.js` içindeki `FONTS` ve `loadFonts` satırlarını değiştir. Seçtiğin yazı tipinde
  Türkçe harfler olmalı (ğ ş ı İ ç ö ü).

## Asla alma

Bunlar stilin dili değil, Paper Billions'ın kendi buluşları. `referans-kareler/` içinde kırmızı "BİREBİR KOPYALAMA" şeridiyle
işaretli olanlar bunlar:

- **Haritaları:** ışık sütunlu karanlık dünya haritası; raptiye, iplik ve sayaç rozeti; açık mavi harita ve kesik uçuş yayı.
- **Grafikleri:** şehir silüetine benzeyen borsa endeksi; çubuk grafik olarak blok kuleler; çizgili defter kâğıdında çubuk
  ve "×90" damgası; balon ve kronometre; üstünde yürünen tepe çizgisi.
- **İmzası:** yeşil çip parıltısı; koyu kutu ve yeşil çizgili isim etiketi.
- **3D setleri:** döner telefonlu masa, yükselen ışıklı gökdelenler.
- **Karakterleri**, adı, sloganı ve yazı tipleri.

Bir de **inanç açısından tarafsız kal:** silüetlerde ve çatılarda cami, kilise, kubbe, çan kulesi, haç ya da hilal yok.
Hollanda silüetinde basamaklı alınlıklar, belediye binası, yel değirmeni, ağaç ve baca kullanıldı.

## Bir sahneyi teslim etmeden önce

- Planın başından, ortasından ve sonundan birer kare al (`--stills`) ve **bak.**
- Kontrol listesi:
  - Kukla havada mı duruyor, bir şeyin içine mi giriyor?
  - Elindeki nesne kartın kenarında kesiliyor mu?
  - Yazı okunuyor mu?
  - Kare düz ya da fazla parlak mı?
  - Kamera bir yerde duruyor mu?
- Kareyi `referans-kareler/_onizleme.jpg` ile yan yana koy: ışık, eşya yoğunluğu, kontur kalınlığı aynı dilde mi?
  İçeriği değil, dili karşılaştır.
- Yüzleri, elleri ve tuttukları nesneleri yakından kontrol et. Bu stilde göz önce karakterlere gidiyor.
