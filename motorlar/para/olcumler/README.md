# Ölçümler: Paper Billions'ın görünümü ve örnek filmimiz

4 Aralık 2026. Kanalın en çok izlenen üç videosu indirildi (1080p, 30 fps) ve kare kare ölçüldü.
Bu rapor içeriği değil, **görünümü ve kurguyu** anlatıyor. İçerik analizi `../analiz/paper_billions.md` dosyasında.
Örnek filmimizin aynı ölçülerle karşılaştırması 10. bölümde.

| kod | video | izlenme (4 Ara) | süre | reklam |
|---|---|---|---|---|
| p01 | How a Chinese Spy Got Inside Nvidia (`_MG4v3foET8`) | 3.330.670 | 19:48 | yok |
| p02 | Why Nvidia Would Fail Without Jensen Huang (`Vy1m4ZXNzpo`) | 1.381.597 | 14:20 | trench.io, 5:35–6:33 ve 13:56'dan sonra |
| p03 | Why the Stock Market Just Crashed (`zEUKLSrbRZk`) | 1.216.487 | 15:00 | yok |

Ölçüm verisi `veri/stil/` klasöründe: her video için görüntü, geçiş, yazı kartı, sahne türü ve ses JSON'u, özet `olcum_ozet.json`.
Örnek filmimizin ölçüleri `veri/film/` klasöründe. Seçilen 12 referans kare `../referans-kareler/` klasöründe.
Ölçüm araçları paylaşılmıyor; ölçtüğümüz bütün sayılar burada.

---

## 1) Kısaca: bu stil ne?

1. **Düz 2D çizgi film, ama düz ışıkla değil.** Karakterler kalın koyu konturlu, yuvarlak kafalı, ince kol ve bacaklı kuklalar. Setler dolu: bir odada 10–20 eşya var. Dolguların üçte biri ile üçte ikisi arasında yumuşak ışık geçişi var, köşeler kararıyor (vinyet), hafif film greni var. Parlayan bir nesne (çip, ışık) çoğu sahnenin merkezi.
2. **Karanlık açılıyor.** Hook'larda zeminin %42–100'ü koyu. En çok izlenen video (p01) neredeyse tamamen gece: örneklenen karelerin %74'ü karanlık.
3. **Kamera hiç durmuyor.** Saniyelerin %90–100'ünde görüntü hareket ediyor. Ölçülen kamera örneklerinin yalnız %22–46'sı sabit. Gerisi itme, yana kayma ve biraz da geri çekilme.
4. **Kesme hızlı, hook'ta daha hızlı.** Bütün filmde 10 saniyede 3,2–4,3 değişim var. İlk 20 saniyede bu 3,5–6'ya çıkıyor. En hızlı hook, en çok izlenen videoda (p01: 20 saniyede 12 değişim).
5. **Siyah ekranda daktilo cümle bir ritim aracı.** Videonun %7–12'si bu kartlar. 14–18 saniyede bir geliyor ve yaklaşık 2 saniye sürüyor. El yazısı cümle 1,2–1,5 saniyede yazılıyor ve 0,5–0,6 saniye bekliyor.
6. **3D bir baharat, ana yemek değil.** Gerçek 3D sahne yalnız p01'de var: karelerin %5'i, ama ilk 50 saniyenin yaklaşık 11 saniyesi. p02'de yalnız eğik düzleme konmuş düz çizimler var (%2). p03'te hiç yok.
7. **Ekranda hep yazı var.** Örneklenen karelerin %65–92'sinde bir isim etiketi, fiyat etiketi, tarih, sayı ya da cümle görünüyor.
8. **Ses duvardan duvara anlatım.** Sürenin %90–98'inde anlatıcı konuşuyor. Ses yüksekliği −14,5 LUFS, ses aralığı 2–3 LU (çok sıkıştırılmış). Tek sessizlik bölüm kartlarının çevresinde.

---

## 2) Görüntü ölçüleri

Her hücre p01 / p02 / p03. "0–20 sn" ve "20–50 sn", bizim yapacağımız 20 saniyelik hook ve 30 saniyelik devamla aynı pencereler.

| ölçü | 0–20 sn | 20–50 sn | bütün film |
|---|---|---|---|
| kesme + geçiş / 10 sn | 6,5 / 5,0 / 3,5 | 4,7 / 5,0 / 3,3 | 4,3 / 3,9 / 3,2 |
| plan süresi ortanca (sn) | 1,57 / 1,40 / 2,03 | 2,10 / 1,73 / 2,77 | 1,93 / 2,02 / 2,73 |
| en kısa %10 plan (sn) | 0,36 / 0,40 / 1,49 | 0,55 / 0,65 / 1,50 | 0,60 / 0,62 / 0,89 |
| en uzun %10 plan (sn) | 2,40 / 3,73 / 3,98 | 3,51 / 3,50 / 3,70 | 4,67 / 5,01 / 5,77 |
| kamera sabit % | 33 / 34 / 22 | 38 / 41 / 32 | 37 / 46 / 43 |
| itme (zoom in) % | 42 / 40 / 50 | 45 / 39 / 39 | 42 / 35 / 36 |
| yana kayma % | 42 / 42 / 48 | 40 / 32 / 50 | 41 / 32 / 38 |
| geri çekilme % | 20 / 22 / 18 | 12 / 16 / 19 | 13 / 12 / 12 |
| hareketli saniye % | 100 / 90 / 100 | 93 / 100 / 93 | 95 / 97 / 96 |
| aynı kalan kare % | 17 / 16 / 5 | 26 / 25 / 22 | 22 / 19 / 20 |
| ikişerli animasyon % | 0,2 / 0,6 / 0,0 | 0,6 / 0,9 / 0,0 | 0,8 / 1,0 / 0,4 |
| parlaklık ortanca (0–1) | 0,14 / 0,22 / 0,66 | 0,05 / 0,28 / 0,23 | 0,15 / 0,32 / 0,28 |
| koyu zemin % | 100 / 85 / 42 | 97 / 63 / 53 | 80 / 55 / 60 |
| renkli piksel % | 63 / 29 / 16 | 31 / 18 / 30 | 29 / 30 / 35 |
| sıcak / yeşil / mavi / mor % | 40·3·9·2 / 12·12·8·19 / 4·13·3·0 | 21·6·5·4 / 18·5·8·2 / 14·13·6·1 | 18·8·12·4 / 24·8·10·2 / 22·9·10·3 |
| ışık geçişli dolgu % | 65 / 31 / 40 | 40 / 33 / 33 | 40 / 35 / 38 |
| gren (×1000) | 1,6 / 1,5 / 1,9 | 0,9 / 2,0 / 1,9 | 1,9 / 1,9 / 1,9 |
| vinyet (köşe ÷ orta) | 0,44 / 0,45 / 0,67 | 0,33 / 1,10 / 0,53 | 0,45 / 0,70 / 0,71 |

Okuma notları:
- **Animasyon tek tek kare.** İkişerli animasyon (aynı pozun iki kare durması) %1'in altında. Yani 30 fps'de akıcı ara kareli kukla animasyonu, elle çizilmiş kare kare animasyon değil.
- **"Aynı kalan kare" %5–26.** Bunlar kameranın da durduğu kısa anlar, çoğu siyah kartın bekleme süresi.
- **Renk imzası sahneye göre.** p01'in hook'u sıcak (mum, restoran), p02'nin hook'u mor gün batımı, p03'ün hook'u yeşil çip ışığı. Bütün filmde sıcak tonlar önde (%18–24). Yeşil, Nvidia'nın parıltısı olarak hep orada (%8–9).
- **Kamera ölçüsü yaklaşık.** 30 fps'de zoom hızı adımlı ölçülüyor. Payları güvenilir, hız değerlerini kullanmadım.

## 3) Geçişler

| ölçü (p01 / p02 / p03) | ilk 60 sn | bütün film |
|---|---|---|
| sert kesme / 10 sn | 2,67 / 2,67 / 2,0 | 2,45 / 2,18 / 2,02 |
| akan geçiş / 10 sn | 1,83 / 0,83 / 1,83 | 1,19 / 0,94 / 1,03 |
| değişimlerin sert kesme payı % | 59 / 76 / 52 | 67 / 70 / 66 |
| akan geçiş süresi ortanca (sn) | 0,37 / 0,40 / 0,30 | 0,30 / 0,37 / 0,33 |

"Akan geçiş" görüntünün büyük kısmının birkaç kare boyunca kaydığı an demek. Karelerde gördüğüm karşılığı:
- **Hareket bulanıklıklı hızlı kaydırma (whip pan).** Örnek: p01'de 8,5. saniyede Jensen'den Alice'e geçiş.
- **Aşağı ya da içeri dalış.** Örnek: p01'de 26. saniyede masanın üstünden masanın altına iniş.
- **Hızlı zoom.**

Değişimlerin üçte ikisi sert kesme. Akan geçişler kısa, 0,3–0,4 saniye.

## 4) Siyah daktilo kartları

| ölçü (p01 / p02 / p03) | değer |
|---|---|
| kart sayısı | 50 / 34 / 46 |
| sürenin payı % | 9,1 / 7,3 / 12,5 |
| kart süresi ortanca (sn) | 2,1 / 1,9 / 2,2 |
| yazılma süresi ortanca (sn) | 1,4 / 1,2 / 1,5 |
| yazı bitince bekleme (sn) | 0,6 / 0,5 / 0,6 |
| iki kart arası ortanca (sn) | 18 / 18 / 14 |
| ilk 50 saniyede kartın başladığı anlar | 4,2 · 20,5 · 29,8 · 41,8 / 1,4 · 22,1 · 31,4 · 45,4 / 7,7 · 23,7 · 34,0 · 48,5 |

- Kart, anlatıcının o anki cümlesinin **vurucu kısmını** kelime kelime yazıyor. Örnekler: "having dinner with a Chinese spy.", "And Jensen has a huge problem.", "So why did the stock market just crash?"
- Cümle bazen kartta başlayıp sonraki planda bitiyor.
- **Bölüm kartı** (örneğin "The Man With the Key", "The Top") yazılmıyor, birden çıkıyor ve yaklaşık 2,1 saniye duruyor. Videoların tek sessiz anları bunların çevresinde.

## 5) Hook'un iskeleti (üç videoda da aynı)

| zaman | ne oluyor | p01 | p02 | p03 |
|---|---|---|---|---|
| 0–2 sn | Soğuk açılış: kişi + parlayan nesne + tuhaflık | yemekte Jensen ve Alice, masanın altında yeşil çip | Jensen para yığınının üstünde, gün batımı | Jensen dev parlayan çipin altında, sayaç "−$400B" |
| 1,5–8 sn | 1. kart: iddianın vurucu kısmı | "having dinner with a Chinese spy." | "And Jensen has a huge problem." | "Nobody h…" |
| 6–20 sn | Her cümleye bir görsel metafor, plan başına 1–3 sn | isim etiketleri, NVIDIA kutuları, yağmurda otel, fotoğraf çeken ajanlar, mantar pano | zaman atlaması (1993→2026), "DAYS LEFT 30" takvimi, CUDA kutusu, çip ve Dünya | iş her zamanki gibi (bölünmüş ekran), S&P 500 = şehir silüeti, balon ve kronometre |
| ~20–24 sn | 2. kart: gizem ya da ters köşe | "Jensen has no idea" | "because he couldn't keep his pants zipped" | "So why did the stock market just crash?" |
| 22–33 sn | Karakter skeci: 2–3 seslendirilmiş replik | "To our customers." / "To friends." | "We accept your resignation." / "Can I keep the jacket?" / "No." | "Best day after a midterm since 1982." / "Does this come with a receipt?" |
| 30–35 sn | 3. kart: vaat | "The kind China isn't allowed to have" | "Nobody thought he would actually go" | "The short answer is an election…" |
| 35–48 sn | "Bu, şunun hikâyesi" + 1. bölüme köprü | casus objektifi, 3D masa ve telefon, başlık, 3D gökdelen | bahis panosu %18 → %100, 60 kişilik organizasyon şeması | harita, gümrük, kasa, takvim |
| 42–49 sn | Bölüm kartı | "The Man With the Key" (41,8) | (yazılı cümle 45,4) | "The Top" (48,5) |

Anlatım hızı İngilizcede ilk 20 saniyede saniyede 2,5–3,0 kelime, 20–50 saniyede 2,5–2,7 kelime.
Türkçe kelimeler daha uzun olduğu için Türkçe anlatımda 20 saniyeye 40–50 kelime sığar.

## 6) Sahne türleri

Her 4 saniyede bir alınan kare, üç alt ajan tarafından türüne göre sınıflandırıldı (p01 296, p02 215, p03 224 kare). Değerler yüzde.

| tür | p01 | p02 | p03 |
|---|---|---|---|
| karakterler bir sette | 57,1 | 62,3 | 45,5 |
| tek karakter yakın plan | 1,7 | 0,0 | 1,3 |
| siyah daktilo kart | 7,8 | 7,0 | 12,5 |
| bölüm kartı | 1,4 | 1,9 | 0,4 |
| grafik | 3,7 | 4,7 | 11,6 |
| harita | 2,7 | 0,5 | 4,5 |
| belge yakın planı | 9,5 | 2,3 | 8,9 |
| sayaç, takvim, saat | 1,7 | 0,9 | 1,3 |
| sade zeminde nesne metaforu | 8,1 | 8,8 | 13,8 |
| reklam | 0 | 8,8 | 0 |
| diğer | 6,4 | 2,8 | 0 |
| **3D görünen** | 5,4 | 1,9 | 0 |
| karanlık | 74 | 38 | 45 |
| ekranda yazı | 65 | 80 | 92 |

- **Yakın plan neredeyse yok.** Tepkiler bile setin içinde, orta planda. Yakın plan yalnız hook'ta, isim etiketiyle tanıştırırken kullanılıyor.
- **Para çoğunlukla nesne olarak gösteriliyor.** Grafik yerine para destesi, kutu, fiyat etiketi kullanılıyor. Grafik ağırlıklı tek video borsa videosu (p03, %11,6).
- **Grafikler metafor.** Örnekler:
  - endeks bir şehir silüeti, kırmızı çizgi düşüyor
  - mavi blok kuleler çubuk grafik olarak
  - yeşil çizgi bir tepe, karakter üstünde yürüyor
  - balon ve kronometre
  - çizgili defter kâğıdında çubuk ve "×90" damgası
- **Haritalar sade.** Örnekler:
  - açık mavi düz harita, kesik çizgiyle uçuş yayı
  - raptiyeler ve iplikler, sayaç rozeti
  - p01'in açılışında karanlık dünya haritası, ışık sütunlu 3D bloklar
- **Tekrar eden araçlar:**
  - ipli kâğıt etiketler
  - alt köşede isim etiketi (koyu kutu, yeşil çizgi)
  - kırmızı damgalar
  - polaroid fotoğraflar ve mantar pano
  - koparılan takvim yaprağı
  - bölünmüş ekran (2–3 panel)
  - kayıt vizörü
  - tweet kartları

### 3D nerede, nasıl?

p01'de bulduklarım (zamanlar gerçek saniye):
- 2,2–3,9 sn: Karanlık dünya haritası. Ülkeler düz doku, üstünde ışık sütunlu kutular var. Kamera perspektifte süzülüyor.
- 37,7–41 ve 46–47 sn: Masa. Toon gölgeli alçak poligonlu bir telefon, kâğıt yığını ve lamba var. Pencerenin arkasındaki Kongre binası düz 2D çizim.
- 44–45,5 ve 49 sn: Gece gökdelenleri. Kutular ve ışıklı pencere dokuları var, kamera aşağıdan yükseliyor.
- Film içinde (alt ajan, 4 saniyelik örnekler): 6:50–6:58 ofis, 8:42–9:58 depo ve veri merkezi, 10:22–11:06 kütüphane koridoru, 13:46–13:50 kale.
- Bu sahnelerde karakterler **düz 2D kart olarak** 3D setin içinde duruyor (referans R06). Arka planlar çoğu zaman 2D çizim. Odak bulanıklığı ve parıltı (bloom) var.

Bu yapı siluet stilinde kurduğumuz düzenle aynı (github.com/kodlaciz/siluet-stili): three.js sahne, içinde Canvas'ta çizilmiş 2D kartlar, derinliğe göre bulanıklık ve bloom.

## 7) Ses

| ölçü (p01 / p02 / p03) | ilk 50 sn | bütün film |
|---|---|---|
| ses yüksekliği (LUFS) | −14,5 / −14,2 / −14,7 | −14,3 / −14,4 / −14,6 |
| ses aralığı (LU) | 3,1 / 2,5 / 2,4 | 2,2 / 2,2 / 2,3 |
| gerçek tepe (dBTP) | −3,1 / −3,1 / −3,3 | −2,7 / −2,8 / −3,0 |
| anlatımın süre payı % | 89 / 98 / 85 | 97 / 97 / 91 |
| 0,6 sn'den uzun sessizlik / dk | 1,2 / 0 / 1,2 | 0,6 / 0,5 / 0,7 |
| anlatıcı perdesi (Hz) | 135 / 167 / 141 | 138 / 137 / 136 |

- Anlatıcının perdesi üç videoda da film boyunca ~136 Hz. Muhtemelen aynı erkek ses (perde eşleşmesi, kesin kanıt değil). Skeçlerde karakterler ayrı seslerle konuşuyor.
- Müzik anlatımın altında sürekli çalıyor. Temposu bölümden bölüme değişiyor: ölçülen kümeler 86 ile 139 vuruş/dk arasında. Müzikle efekt aynı kanalda olduğu için ayrı ayrı sayılamadı.
- Sessizlik yalnız bölüm kartlarında var. Orada yaklaşık 2–4,5 saniye yalnız müzik ve efekt çalıyor, ses de yaklaşık 10 dB düşüyor (p01: konuşma −14,3, boşluk −24,3 LUFS).

## 8) Bizim kit için çıkan kurallar

| | hedef (ölçülen aralık) |
|---|---|
| 20 sn hook | 7–12 değişim, plan ortanca 1,4–2,0 sn, en az 1 akan geçiş (whip ya da dalış, 0,3–0,4 sn) |
| 30 sn devam | 10–15 değişim, plan ortanca 1,7–2,8 sn |
| kamera | sabit en çok %35; itme %40–50, kayma %40–50, geri çekilme %15–20; saniyelerin %90'ından fazlası hareketli |
| yazı kartı | 50 saniyede 4 kart: ~2–8, ~20–24, ~30–34 sn, ~42–49 sn'de bölüm kartı; yazma 1,2–1,5 sn, bekleme 0,5–0,6 sn |
| skeç | 22–33 sn arasında 2–3 kısa replik, karakterlere ayrı ses |
| ışık | hook'ta koyu zemin en az %50; sahne başına tek baskın ışık; ışık geçişli dolgu %30–65; vinyet 0,35–0,7; gren ~1,9 |
| 3D | hook'ta 1–2 kısa 3D plan (toplam ~5–10 sn), karakterler 2D kart |
| yazı | karelerin çoğunda en az bir etiket, tarih ya da sayı |
| ses | −14,5 LUFS, ses aralığı ≤3 LU, anlatım %90+, tek sessizlik bölüm kartında |

## 9) Sınırlar

- Üç video, tek kanal, aynı ay. Kanal o tarihte 10 videoluktu.
- Sahne türlerini alt ajanlar 4 saniyede bir alınan küçük karelerden sınıflandırdı. 3D'yi ve bazı türleri kaçırmış olabilirler: p01'in hook'undaki 3D anlar onların listesinde yok, ben ayrıca baktım.
- İlk kontak sayfaları 2 saniye geç örnekliyordu. Hata bulunup düzeltildi; alt ajanların JSON'larında `t_gercek` alanı doğru zamanı veriyor.
- Kamera hızları 30 fps'de adımlı ölçülüyor. Yalnız paylar kullanıldı.
- p01 ve p02'de videonun ilk karesi (0,03 sn) kesme sayıldı. Bu yüzden iki videonun 0–20 sn kesme değerleri 10 saniyede yaklaşık 0,5 fazla. Gerçek değişim sayısı ilk 20 saniyede p01 12, p02 9, p03 7.
- Müzik ile efekt ayrılamadı (ikisi aynı kanalda). Konuşmanın altındaki efektler sayılamadı.

---

## 10) Örnek filmin ölçüleri

"Laleden yapay zekâya" filmini Paper'ı ölçtüğümüz araçlarla ve aynı pencerelerde ölçtük. Film altı sürümden geçti:

| sürüm | süre | ne değişti |
|---|---|---|
| v1 | 53,6 sn | ilk film: açılış, devam, bölüm kartı |
| v2–v4 | 53,6 sn | ölçüp düzelttik: kart beklemesi, kamera, kurgu |
| v5 | 86,6 sn | 33 saniyelik gündüz bölümü; kuklalar referansla yan yana konup düzeltildi |
| v6 | 88,6 sn | son hâl: anlatım Google AI Studio sesi. `../ornek/laleden-yapay-zekaya.mp4` bu sürüm. |

Tablolarda v1 (ilk), v4 (düzeltmelerden sonra) ve v6 (son) var. Her satırın son sütunu v6'nın Paper'ın üç videosunun aralığına
düşüp düşmediğini söylüyor. v2, v3 ve v5'in verileri de `veri/film/` içinde.

**İlk 20 saniye**

| ölçü | Paper p01 / p02 / p03 | Paper aralığı | v1 | v4 | v6 (son) | v6 aralıkta |
|---|---|---|---|---|---|---|
| kesme + geçiş / 10 sn | 6,5 / 5,0 / 3,5 | 3,5–6,5 | 4,5 | 5,5 | **5,0** | evet |
| plan süresi ortanca (sn) | 1,57 / 1,40 / 2,03 | 1,40–2,03 | 2,07 | 1,55 | **1,63** | evet |
| kamera sabit % | 33 / 34 / 22 | 22–34 | 9 | 15 | **14** | **hayır** |
| itme % | 42 / 40 / 50 | 40–50 | 73 | 68 | **71** | **hayır** |
| yana kayma % | 42 / 42 / 48 | 42–48 | 88 | 69 | **61** | **hayır** |
| geri çekilme % | 20 / 22 / 18 | 18–22 | 15 | 14 | **15** | **hayır** |
| hareketli saniye % | 100 / 90 / 100 | 90–100 | 95 | 100 | **100** | evet |
| aynı kalan kare % | 17 / 16 / 5 | 5–17 | 11 | 8 | **9** | evet |
| ikişerli animasyon % | 0,2 / 0,6 / 0,0 | 0,0–0,6 | 0,0 | 0,2 | **0,7** | **hayır** |
| parlaklık ortanca (0–1) | 0,14 / 0,22 / 0,66 | 0,14–0,66 | 0,12 | 0,16 | **0,16** | evet |
| koyu zemin % | 100 / 85 / 42 | 42–100 | 88 | 85 | **88** | evet |
| renkli piksel % | 63 / 29 / 16 | 16–63 | 46 | 46 | **47** | evet |
| sıcak % | 40 / 12 / 4 | 4–40 | 42 | 50 | **51** | **hayır** |
| yeşil % | 3 / 12 / 13 | 3–13 | 1 | 1 | **1** | **hayır** |
| mavi % | 9 / 8 / 3 | 3–9 | 3 | 3 | **4** | evet |
| ışık geçişli dolgu % | 65 / 31 / 40 | 31–65 | 83 | 87 | **86** | **hayır** |
| gren (×1000) | 1,6 / 1,5 / 1,9 | 1,5–1,9 | 2,3 | 2,7 | **2,7** | **hayır** |
| vinyet (köşe ÷ orta) | 0,44 / 0,45 / 0,67 | 0,44–0,67 | 0,17 | 0,33 | **0,34** | **hayır** |

**20–50 saniye**

| ölçü | Paper p01 / p02 / p03 | Paper aralığı | v1 | v4 | v6 (son) | v6 aralıkta |
|---|---|---|---|---|---|---|
| kesme + geçiş / 10 sn | 4,7 / 5,0 / 3,3 | 3,3–5,0 | 3,3 | 3,7 | **4,0** | evet |
| plan süresi ortanca (sn) | 2,10 / 1,73 / 2,77 | 1,73–2,77 | 2,43 | 2,42 | **2,27** | evet |
| kamera sabit % | 38 / 41 / 32 | 32–41 | 18 | 31 | **28** | **hayır** |
| itme % | 45 / 39 / 39 | 39–45 | 68 | 56 | **53** | **hayır** |
| yana kayma % | 40 / 32 / 50 | 32–50 | 45 | 30 | **36** | evet |
| geri çekilme % | 12 / 16 / 19 | 12–19 | 13 | 12 | **17** | evet |
| hareketli saniye % | 93 / 100 / 93 | 93–100 | 93 | 100 | **100** | evet |
| aynı kalan kare % | 26 / 25 / 22 | 22–26 | 15 | 11 | **12** | **hayır** |
| ikişerli animasyon % | 0,6 / 0,9 / 0,0 | 0,0–0,9 | 0,0 | 1,1 | **1,6** | **hayır** |
| parlaklık ortanca (0–1) | 0,05 / 0,28 / 0,23 | 0,05–0,28 | 0,13 | 0,18 | **0,22** | evet |
| koyu zemin % | 97 / 63 / 53 | 53–97 | 100 | 85 | **83** | evet |
| renkli piksel % | 31 / 18 / 30 | 18–31 | 38 | 38 | **52** | **hayır** |
| sıcak % | 21 / 18 / 14 | 14–21 | 39 | 39 | **41** | **hayır** |
| yeşil % | 6 / 5 / 13 | 5–13 | 0 | 1 | **1** | **hayır** |
| mavi % | 5 / 8 / 6 | 5–8 | 4 | 2 | **2** | **hayır** |
| ışık geçişli dolgu % | 40 / 33 / 33 | 33–40 | 81 | 80 | **81** | **hayır** |
| gren (×1000) | 0,9 / 2,0 / 1,9 | 0,9–2,0 | 2,4 | 2,5 | **2,5** | **hayır** |
| vinyet (köşe ÷ orta) | 0,33 / 1,10 / 0,53 | 0,33–1,10 | 0,22 | 0,45 | **0,44** | evet |

**İlk 50 saniyede kamera** (videoda anlatılan ölçü: v1 %14 → v4 %25)

| ölçü | Paper p01 / p02 / p03 | Paper aralığı | v1 | v4 | v6 (son) | v6 aralıkta |
|---|---|---|---|---|---|---|
| kamera sabit % (Paper: 0–20 ve 20–50 aralıklarının birleşimi) | 33 / 34 / 22 | 22–34 | 14 | 25 | **22** | evet |

**Geçişler** (bizde bütün film, Paper'da ilk 60 saniye)

| ölçü | Paper p01 / p02 / p03 | Paper aralığı | v1 | v4 | v6 (son) | v6 aralıkta |
|---|---|---|---|---|---|---|
| sert kesme / 10 sn | 2,67 / 2,67 / 2,00 | 2,00–2,67 | 1,87 | 2,05 | **2,37** | evet |
| akan geçiş / 10 sn | 1,83 / 0,83 / 1,83 | 0,83–1,83 | 1,68 | 1,31 | **1,35** | evet |
| sert kesme payı % | 59 / 76 / 52 | 52–76 | 53 | 61 | **64** | evet |
| akan geçiş süresi ortanca (sn) | 0,37 / 0,40 / 0,30 | 0,30–0,40 | 0,50 | 0,37 | **0,58** | **hayır** |

**Yazı kartları**

| ölçü | Paper p01 / p02 / p03 | Paper aralığı | v1 | v4 | v6 (son) | v6 aralıkta |
|---|---|---|---|---|---|---|
| kart payı % | 9,1 / 7,3 / 12,5 | 7,3–12,5 | 10,4 | 10,6 | **10,7** | evet |
| yazılma süresi ortanca (sn) | 1,4 / 1,2 / 1,5 | 1,2–1,5 | 0,8 | 1,2 | **1,1** | **hayır** |
| yazı bitince bekleme ortanca (sn) | 0,6 / 0,5 / 0,6 | 0,5–0,6 | 0,1 | 0,7 | **0,8** | **hayır** |
| kartın başladığı anlar (sn) | ilk 50 sn: 4,2 · 20,5 · 29,8 · 41,8 / 1,4 · 22,1 · 31,4 · 45,4 / 7,7 · 23,7 · 34,0 · 48,5 | | 7,5 · 21,8 · 35,9 · 51,3 | 6,2 · 20,9 · 35,2 | **6,4 · 22,0 · 36,7 · 64,4 · 78,5** | |

**Ses** (ilk 50 saniye)

| ölçü | Paper p01 / p02 / p03 | Paper aralığı | v1 | v4 | v6 (son) | v6 aralıkta |
|---|---|---|---|---|---|---|
| ses yüksekliği (LUFS) | −14,5 / −14,2 / −14,7 | −14,7–−14,2 | −14,3 | −14,3 | **−14,7** | evet |
| ses aralığı (LU) | 3,1 / 2,5 / 2,4 | 2,4–3,1 | 3,4 | 3,1 | **2,8** | evet |
| gerçek tepe (dBTP) | −3,1 / −3,1 / −3,3 | −3,3–−3,1 | −3,5 | −3,5 | **−3,1** | evet |
| anlatımın süre payı % | 89 / 98 / 85 | 85–98 | 86 | 86 | **74** | **hayır** |

### Ölçünce ne düzelttik

- **Yazı kartları.** v1'de cümle yazılır yazılmaz kart gidiyordu: bekleme 0,1 saniye. Paper 0,5–0,6 saniye bekletiyor. Sonraki
  sürümlerde bizim kartlar da bekliyor.
- **Kamera.** v1 fazla hareketliydi: ilk 50 saniyede kameranın sabit kaldığı pay %14'tü. Paper'ın "sabit" saydığı şey aslında çok
  yavaş bir kayma: saniyede %1,2'den az zoom, genişliğin %1,5'inden az yana kayma. Bazı planlarda kamerayı durdurmadık,
  yavaşlattık (`story.js` içinde `calm`). v4'te pay %25 oldu.
- **Ölçünün kendisi.** Referanstan aldığımız kontak sayfaları iki saniye geç örnekliyordu (9. bölüm). Hata bulundu, düzeltildi.
- **Gece.** v4'te bütün sahneler geceydi. Oysa ölçtüğümüz üç videonun ikisinde sahnelerin yarıdan fazlası aydınlık. v5'e
  güneşli bir bahçe, öğleden sonra ışığı ve akşamüstüyle 33 saniyelik bir bölüm ekledik.
- **Kuklalar.** Kuklaları referans karelerin yanına koyunca altı fark çıktı. Hepsi `../STIL_KITABI.md` "Kuklalar" bölümünde.

### Bilerek bıraktıklarımız

- **İlk 20 saniye Paper'dan hareketli.** Kamera sabit payı %14 (Paper %22–34), itme ve kayma payları aralığın üstünde.
- **Işık geçişli dolgu %81–86** (Paper en çok %65). Boyanmış dokular ve yumuşak ışık bizim filmin yüzeyi.
- **Sıcak renk fazla, yeşil yok denecek kadar az.** Yeşil çip parıltısı Paper'ın imzası; bizim imzamız kehribar rengi parlayan
  lale soğanı. Yeşil yalnız gündüz bölümünün bitkilerinde var.
- **Gren 2,5–2,7** (Paper 0,9–2,0) ve ilk 20 saniyede vinyet 0,34 (Paper 0,44–0,67): biraz daha greni, biraz daha koyu köşeleri var.
- **Anlatımın süre payı v6'da %74** (v1–v4 %86, Paper %85–98). Son seste her cümle filmin eski cümle yerinden başladı; eski
  yerinden kısa kalan cümlelerin arkasındaki boşluk uzadı.
- **Akan geçişler v6'da 0,58 saniye** (Paper 0,30–0,40). Son ses bazı cümlelerde daha çok yer istedi; film oralarda biraz
  yavaş oynuyor (`stories/laleden-yapay-zekaya/zaman.js`).
- **Kartlar** 1,1 saniyede yazılıyor ve 0,8 saniye bekliyor (Paper 1,2–1,5 ve 0,5–0,6). Kart payı aralıkta: %10,7.

### Dosyalar

`veri/film/` içinde her sürüm için dört dosya var (N = sürüm numarası):

| dosya | ne var |
|---|---|
| `demoN.json` | görüntü: kesme, plan süresi, kamera payları, parlaklık, renk aileleri, dolgu, gren, vinyet; pencereler `0-20`, `20-50`, `0-23.1`, `0-50` ve saniye saniye değerler |
| `demoN_gecis.json` | sert kesme ve akan geçişler, süreleri, zamanları |
| `demoN_kart.json` | siyah yazı kartları: başlangıç, bitiş, yazılma ve bekleme süreleri |
| `ses_demoN.json` | ses yüksekliği, ses aralığı, gerçek tepe, anlatımın süre payı, sessizlikler |

`veri/stil/` içinde Paper'ın üç videosu için aynı dosyalar var (`p01.json`, `p01_gecis.json`, `p01_kart.json`, `p01_sahne.json`,
`ses_p01.json` …) ve üçünün özeti `olcum_ozet.json`.
