# Görüntü ölçümleri

Kanalın 17 Kasım 2026'daki en yeni dört videosunu kare kare ölçtük. Buradaki sayılar bir görüşü değil, piksellerden
çıkan ölçüleri gösterir. Stil kitabındaki her kural bu tablolardaki bir satıra dayanır.

| Kod | Video | Süre | Kanca (ölçülen ilk 60 sn) | Gövde |
|---|---|---|---|---|
| k01 | Dying Is Complicated | 14:00 | 0:12 – 1:12 (baştaki 12 sn'lik canlı çekim reklam sayılmadı) | 0:12 – 12:42 |
| k02 | How I Survived Late-Stage Cancer | 14:54 | 0:00 – 1:00 | 0:00 – 12:05 |
| k03 | You Will Only Like Half of This Video | 3:34 | 0:00 – 1:00 | 0:00 – 1:13 (gerisi takvim tanıtımı) |
| k04 | Humanity's First Civilization | 17:31 | 0:00 – 1:00 | 0:00 – 15:41 |

Videoların hepsi 1920 × 1080, saniyede 60 kare. Gövde, videonun mağaza ve sponsor bölümleri dışında kalan kısmıdır.

## Nasıl ölçtük

- **Hareket ve kurgu:** her kareyi bir öncekiyle karşılaştırdık. Görüntünün yarısından fazlası tek karede değişiyor ve
  öncesi sonrası sakinse bu bir sert kesmedir. Görüntünün dörtte birinden fazlası en az 0,1 saniye boyunca her karede
  değişiyorsa bu bir akan geçiştir: hızlı bir kamera hareketi ya da kareyi kaplayan bir şekil.
- **Kamera:** her 0,1 saniyede karenin kayma ve büyüme miktarını ölçtük.
- **Renk ve ton:** saniyede iki kareyi Lab renk uzayında ölçtük. Renk aileleri Lab ton açısına göre ayrılır; doygun
  laciverti bu ölçü mor ailesine sayar.
- **Yüzey:** kareyi 20 piksellik karolara böldük. İçinden sert kenar geçmeyen karoda renk 0,02'den fazla değişiyorsa
  o karo renk geçişi taşıyor demektir.

## Kanca: ilk 60 saniye

"Aralık" dört videonun en küçük ve en büyük değeridir. Demo sütununda ◦ işareti, değerin aralığın dışına aralık
genişliğinin %15'inden fazla taştığını gösterir. Daha küçük taşmalar işaretlenmedi: dört video küçük bir örnek, aralığın
ucu kesin bir sınır değil.

| Ölçü | k01 | k02 | k03 | k04 | Aralık | Demo v1 | Demo v2 | Demo v3 | Demo v4 | 
|---|---|---|---|---|---|---|---|---|---|
| **Hareket** | | | | | | | | | |
| Bir öncekiyle aynı kare (%) | 23,1 | 25,5 | 23,0 | 26,8 | 23,0 – 26,8 | 13,8 ◦ | 14,3 ◦ | 13,5 ◦ | 13,6 ◦ | 
| "İkişerli" kare, yani 30 kare/sn izi (%) | 0,9 | 1,4 | 0,2 | 1,7 | 0,2 – 1,7 | 0,2 | 0,4 | 0,2 | 0,3 | 
| İçinde hareket olan saniye (%) | 93,3 | 95,0 | 95,0 | 96,7 | 93,3 – 96,7 | 97,5 ◦ | 97,5 ◦ | 97,5 ◦ | 97,5 ◦ | 
| En uzun tam donuk an (sn) | 4,12 | 2,27 | 3,38 | 2,48 | 2,27 – 4,12 | 1,47 ◦ | 2,18 | 2,23 | 2,23 | 
| Kareden kareye değişen piksel, ortalama (%) | 3,05 | 3,49 | 1,97 | 1,85 | 1,85 – 3,49 | 3,90 ◦ | 3,78 ◦ | 3,58 | 3,56 | 
| Neredeyse hiçbir şeyin değişmediği kare (%) | 54,9 | 36,2 | 40,4 | 55,1 | 36,2 – 55,1 | 46,3 | 46,0 | 46,3 | 46,2 | 
| **Kamera** | | | | | | | | | |
| Sabit (%) | 46,6 | 45,1 | 42,6 | 30,8 | 30,8 – 46,6 | 51,0 ◦ | 50,4 ◦ | 50,0 ◦ | 46,5 | 
| Kayıyor (%) | 30,1 | 48,0 | 36,6 | 46,0 | 30,1 – 48,0 | 30,5 | 30,1 | 31,9 | 36,4 | 
| İçeri itiyor (%) | 31,5 | 19,8 | 25,5 | 28,6 | 19,8 – 31,5 | 31,5 | 33,2 | 34,2 ◦ | 36,4 ◦ | 
| Geri çekiyor (%) | 17,3 | 13,1 | 19,5 | 34,8 | 13,1 – 34,8 | 16,7 | 15,9 | 14,5 | 15,1 | 
| Zoom hızı, ortanca (% / sn) | 7,44 | 7,44 | 7,44 | 12,62 | 7,44 – 12,62 | 5,89 ◦ | 5,89 ◦ | 5,89 ◦ | 7,44 | 
| Kayma hızı, ortanca (kare genişliğinin %'si / sn) | 9,38 | 6,25 | 4,42 | 9,38 | 4,42 – 9,38 | 17,68 ◦ | 20,96 ◦ | 13,98 ◦ | 8,84 | 
| **Kurgu** | | | | | | | | | |
| Sert kesme (10 sn'de) | 0,17 | 0,67 | 1,33 | 0,17 | 0,17 – 1,33 | 0,25 | 0,25 | 0,25 | 0,25 | 
| Akan geçiş (10 sn'de) | 0,33 | 0,17 | 0,17 | 0,50 | 0,17 – 0,50 | 1,25 ◦ | 1,00 ◦ | 0,75 ◦ | 0,75 ◦ | 
| Değişimlerin içinde sert kesme payı (%) | 33,3 | 80,0 | 88,9 | 25,0 | 25,0 – 88,9 | 16,7 | 20,0 | 25,0 | 25,0 | 
| Akan geçişin süresi, ortanca (sn) | 0,49 | 0,20 | 0,30 | 0,18 | 0,18 – 0,49 | 0,23 | 0,28 | 0,33 | 0,33 | 
| İki görüntü değişimi arası, ortanca (sn) | 10,72 | 7,37 | 5,88 | 11,78 | 5,88 – 11,78 | 5,45 | 6,03 | 5,37 | 5,37 | 
| **Ton** | | | | | | | | | |
| Parlaklık, en koyu %5 | 0,023 | 0,243 | 0,039 | 0,048 | 0,023 – 0,243 | 0,048 | 0,049 | 0,050 | 0,050 | 
| Parlaklık, ortanca | 0,132 | 0,741 | 0,169 | 0,089 | 0,089 – 0,741 | 0,143 | 0,167 | 0,167 | 0,167 | 
| Parlaklık, en açık %5 | 0,898 | 0,940 | 0,640 | 0,283 | 0,283 – 0,940 | 0,632 | 0,636 | 0,637 | 0,636 | 
| Çok koyu piksel, 0,08 altı (%) | 36,4 | 0,4 | 31,8 | 31,8 | 0,4 – 36,4 | 30,2 | 23,7 | 23,7 | 23,7 | 
| Çok açık piksel, 0,9 üstü (%) | 5,45 | 22,32 | 0,97 | 0,00 | 0,00 – 22,32 | 0,85 | 0,96 | 0,76 | 0,76 | 
| Köşe / merkez parlaklığı | 0,478 | 1,237 | 0,318 | 0,398 | 0,318 – 1,237 | 0,395 | 0,393 | 0,387 | 0,387 | 
| Koyu zeminli kare (%) | 83,3 | 18,3 | 72,5 | 100,0 | 18,3 – 100,0 | 82,5 | 82,5 | 83,8 | 83,8 | 
| Açık zeminli kare (%) | 16,7 | 75,0 | 8,3 | 0,0 | 0,0 – 75,0 | 15,0 | 15,0 | 15,0 | 15,0 | 
| **Renk** | | | | | | | | | |
| Doygunluk, ortanca (Lab kroma) | 47,5 | 40,6 | 38,8 | 28,5 | 28,5 – 47,5 | 42,3 | 42,3 | 41,1 | 41,1 | 
| Doygunluk, en canlı %10 | 56,0 | 69,5 | 80,5 | 54,3 | 54,3 – 80,5 | 68,4 | 68,6 | 62,1 | 62,2 | 
| Mor / lacivert / pembe ailesi (%) | 64,4 | 39,6 | 61,3 | 56,7 | 39,6 – 64,4 | 73,7 ◦ | 67,5 | 66,4 | 66,4 | 
| Mavi / turkuaz ailesi (%) | 6,2 | 11,3 | 21,0 | 7,8 | 6,2 – 21,0 | 6,2 | 12,3 | 12,1 | 12,1 | 
| Yeşil ailesi (%) | 15,3 | 39,7 | 7,3 | 0,9 | 0,9 – 39,7 | 1,1 | 14,4 | 15,4 | 15,4 | 
| Sıcak aile: kırmızı, turuncu, sarı (%) | 7,8 | 7,1 | 5,4 | 12,3 | 5,4 – 12,3 | 17,8 ◦ | 4,4 | 4,7 | 4,7 | 
| Aynı karedeki renk tonu sayısı (24 dilimden) | 3 | 4 | 5 | 4 | 3 – 5 | 2 | 3 | 3 | 3 | 
| **Yüzey** | | | | | | | | | |
| Kenarsız alanlarda renk geçişi taşıyan karo (%) | 44,5 | 1,0 | 45,6 | 23,5 | 1,0 – 45,6 | 46,5 | 46,5 | 43,7 | 44,4 | 
| Sert kenar (1000 piksellik tarama çizgisinde) | 19,9 | 31,7 | 31,1 | 21,9 | 19,9 – 31,7 | 38,1 ◦ | 37,5 ◦ | 35,3 ◦ | 34,7 ◦ | 
| İçinden kenar geçen 20 px'lik karo (%) | 26,0 | 38,6 | 41,2 | 35,2 | 26,0 – 41,2 | 54,0 ◦ | 49,6 ◦ | 48,0 ◦ | 45,5 ◦ | 
| Koyu ince çizgi, yani kontur (%) | 0,06 | 0,11 | 0,14 | 0,03 | 0,03 – 0,14 | 0,14 | 0,13 | 0,15 | 0,15 | 
| Açık ince çizgi (%) | 0,03 | 0,15 | 0,20 | 0,09 | 0,03 – 0,20 | 0,63 ◦ | 0,61 ◦ | 0,58 ◦ | 0,57 ◦ | 
| En yaygın tek rengin payı (%) | 20,9 | 50,6 | 20,2 | 31,4 | 20,2 – 50,6 | 17,8 | 16,6 | 16,7 | 16,8 | 
| En yaygın 4 rengin payı (%) | 50,1 | 73,5 | 43,1 | 64,4 | 43,1 – 73,5 | 47,7 | 40,3 | 41,6 | 41,6 | 
| Karenin %90'ını kaplayan renk kutusu sayısı | 25 | 16 | 38 | 14 | 14 – 38 | 38 | 41 | 39 | 40 | 

## Gövde: videonun tamamı

| Ölçü | k01 | k02 | k03 | k04 | Aralık | 
|---|---|---|---|---|---|
| **Hareket** | | | | | |
| Bir öncekiyle aynı kare (%) | 24,1 | 21,6 | 22,6 | 31,0 | 21,6 – 31,0 | 
| "İkişerli" kare, yani 30 kare/sn izi (%) | 0,7 | 0,7 | 0,1 | 0,7 | 0,1 – 0,7 | 
| İçinde hareket olan saniye (%) | 93,5 | 94,2 | 95,9 | 91,8 | 91,8 – 95,9 | 
| En uzun tam donuk an (sn) | 6,22 | 4,60 | 3,38 | 5,05 | 3,38 – 6,22 | 
| Kareden kareye değişen piksel, ortalama (%) | 2,67 | 2,76 | 2,72 | 2,91 | 2,67 – 2,91 | 
| Neredeyse hiçbir şeyin değişmediği kare (%) | 43,7 | 36,2 | 37,8 | 47,7 | 36,2 – 47,7 | 
| **Kamera** | | | | | |
| Sabit (%) | 43,5 | 42,3 | 41,5 | 44,8 | 41,5 – 44,8 | 
| Kayıyor (%) | 38,6 | 39,0 | 35,0 | 43,3 | 35,0 – 43,3 | 
| İçeri itiyor (%) | 24,6 | 23,5 | 25,8 | 16,9 | 16,9 – 25,8 | 
| Geri çekiyor (%) | 22,2 | 20,8 | 22,3 | 18,2 | 18,2 – 22,3 | 
| Zoom hızı, ortanca (% / sn) | 12,62 | 7,44 | 7,44 | 7,44 | 7,44 – 12,62 | 
| Kayma hızı, ortanca (kare genişliğinin %'si / sn) | 6,99 | 6,25 | 4,42 | 6,99 | 4,42 – 6,99 | 
| **Kurgu** | | | | | |
| Sert kesme (10 sn'de) | 0,35 | 0,77 | 1,23 | 0,77 | 0,35 – 1,23 | 
| Akan geçiş (10 sn'de) | 0,40 | 0,14 | 0,41 | 0,20 | 0,14 – 0,41 | 
| Değişimlerin içinde sert kesme payı (%) | 46,4 | 84,8 | 75,0 | 79,1 | 46,4 – 84,8 | 
| Akan geçişin süresi, ortanca (sn) | 0,24 | 0,23 | 0,30 | 0,27 | 0,23 – 0,30 | 
| İki görüntü değişimi arası, ortanca (sn) | 8,67 | 8,00 | 5,20 | 7,37 | 5,20 – 8,67 | 
| **Ton** | | | | | |
| Parlaklık, en koyu %5 | 0,034 | 0,142 | 0,049 | 0,137 | 0,034 – 0,142 | 
| Parlaklık, ortanca | 0,094 | 0,330 | 0,206 | 0,445 | 0,094 – 0,445 | 
| Parlaklık, en açık %5 | 0,545 | 0,835 | 0,744 | 0,804 | 0,545 – 0,835 | 
| Çok koyu piksel, 0,08 altı (%) | 39,5 | 1,5 | 28,9 | 0,1 | 0,1 – 39,5 | 
| Çok açık piksel, 0,9 üstü (%) | 0,38 | 2,18 | 1,22 | 1,06 | 0,38 – 2,18 | 
| Köşe / merkez parlaklığı | 0,742 | 0,948 | 0,356 | 0,942 | 0,356 – 0,948 | 
| Koyu zeminli kare (%) | 74,9 | 44,6 | 69,2 | 42,5 | 42,5 – 74,9 | 
| Açık zeminli kare (%) | 16,7 | 39,0 | 9,6 | 33,2 | 9,6 – 39,0 | 
| **Renk** | | | | | |
| Doygunluk, ortanca (Lab kroma) | 46,6 | 48,6 | 42,0 | 31,5 | 31,5 – 48,6 | 
| Doygunluk, en canlı %10 | 72,3 | 70,4 | 78,3 | 63,2 | 63,2 – 78,3 | 
| Mor / lacivert / pembe ailesi (%) | 68,4 | 53,7 | 54,6 | 21,1 | 21,1 – 68,4 | 
| Mavi / turkuaz ailesi (%) | 10,3 | 5,6 | 25,2 | 14,5 | 5,6 – 25,2 | 
| Yeşil ailesi (%) | 3,4 | 20,8 | 9,4 | 14,2 | 3,4 – 20,8 | 
| Sıcak aile: kırmızı, turuncu, sarı (%) | 11,6 | 12,6 | 6,1 | 35,3 | 6,1 – 35,3 | 
| Aynı karedeki renk tonu sayısı (24 dilimden) | 3 | 3 | 5 | 5 | 3 – 5 | 
| **Yüzey** | | | | | |
| Kenarsız alanlarda renk geçişi taşıyan karo (%) | 43,3 | 7,5 | 45,6 | 31,0 | 7,5 – 45,6 | 
| Sert kenar (1000 piksellik tarama çizgisinde) | 25,7 | 30,9 | 32,0 | 35,9 | 25,7 – 35,9 | 
| İçinden kenar geçen 20 px'lik karo (%) | 34,1 | 36,5 | 42,9 | 46,6 | 34,1 – 46,6 | 
| Koyu ince çizgi, yani kontur (%) | 0,07 | 0,12 | 0,14 | 0,18 | 0,07 – 0,18 | 
| Açık ince çizgi (%) | 0,10 | 0,14 | 0,21 | 0,26 | 0,10 – 0,26 | 
| En yaygın tek rengin payı (%) | 25,8 | 37,8 | 19,9 | 21,9 | 19,9 – 37,8 | 
| En yaygın 4 rengin payı (%) | 55,3 | 76,6 | 42,7 | 50,4 | 42,7 – 76,6 | 
| Karenin %90'ını kaplayan renk kutusu sayısı | 23 | 14 | 40 | 30 | 14 – 40 | 

## Demo v4: aralık dışında kalan ölçüler

| Ölçü | Demo | Referans aralığı |
|---|---|---|
| Bir öncekiyle aynı kare (%) | 13,6 | 23,0 – 26,8 |
| İçinde hareket olan saniye (%) | 97,5 | 93,3 – 96,7 |
| İçeri itiyor (%) | 36,4 | 19,8 – 31,5 |
| Akan geçiş (10 sn'de) | 0,75 | 0,17 – 0,50 |
| Sert kenar (1000 piksellik tarama çizgisinde) | 34,7 | 19,9 – 31,7 |
| İçinden kenar geçen 20 px'lik karo (%) | 45,5 | 26,0 – 41,2 |
| Açık ince çizgi (%) | 0,57 | 0,03 – 0,20 |

## Demo neden bazı ölçülerde aralığın dışında

Yukarıdaki tablolar ölçümden geliyor; bu bölüm elle yazıldı. Demo dört sürümde ölçüldü; aralık dışındaki ölçü sayısı
13'ten 7'ye indi. Kalan yediyi bilerek bıraktık. Nedenleri ve neden dokunmadığımız aşağıda, üç başlıkta.

**1. Demo referanstan daha çok kıpırdıyor**

- İlgili ölçüler: bir öncekiyle aynı kare, içinde hareket olan saniye.
- Referans karelerin dörtte birinde görüntüyü olduğu gibi tutuyor. Demoda yıldızlar, toz, nefes ve kamera hiç durmuyor;
  aynı kalan kare payı referansın yarısı kadar.
- Bunu bilerek bıraktık: sahnelere duruş eklenebilirdi, ama 40 saniyelik kancada sürekli hareket gözümüze daha iyi geldi.

**2. Kamera çok itiyor, bağlantılar referanstan hareketli**

- İlgili ölçüler: içeri itme payı, akan geçiş sayısı.
- Demo neredeyse her sahnede içeri itiyor: ölçülen anların %36'sı (referans %20–32).
- 40 saniyelik demoda yedi bağlantının altısı akan geçiş olarak tasarlandı: hızlı bir mercek uçuşu ya da kareyi kaplayan
  bir şekil. Ölçü bunların üçünü akan geçiş sayıyor (10 saniyede 0,75). Referans aynı sürede bir ya da iki tane yapıyor,
  gerisini sert kesmeyle bağlıyor.
- İlk üç sürümde sabit kamera payı, zoom hızı ve kayma hızı da aralığın dışındaydı; son sürümde üçü de aralıkta. Kamera
  değişmedi, yalnızca yıldızlar azaldı: ölçü yıldızlı karelerde hareketi yanlış okuyor. Kamera satırları kaba gösterge.
- Akan bağlantıları bilerek bıraktık: filmin fikri hiç durmayan bir yolculuk, sahnelerin birbirine akması bundan.
- Zoom hızı ölçüsü kaba basamaklı: dört video ve demo yalnızca üç değer alıyor (5,89, 7,44, 12,62).

**3. Oda sahnesi kalabalık; galaksi ve yörünge sahneleri küçük parçalardan kurulu**

- İlgili ölçüler: sert kenar, içinden kenar geçen karo, açık ince çizgi.
- Aynı üç ölçü son sürümde sahne sahne (her sahnenin ortancası):

| Sahne | Süre (sn) | Sert kenar | Kenarlı karo (%) | Açık ince çizgi (%) |
|---|---|---|---|---|
| Oda (açılış) | 5,9 | 38,8 | 60,2 | 0,46 |
| Dünya | 5,2 | 21,3 | 31,1 | 0,41 |
| Yörünge | 5,4 | 24,2 | 53,6 | 0,63 |
| Galaksi | 5,3 | 47,0 | 48,1 | 0,92 |
| Sayaç kartı | 5,6 | 38,9 | 43,4 | 0,70 |
| Sarmal | 3,1 | 34,2 | 34,3 | 1,09 |
| Oda (dönüş) | 6,3 | 39,4 | 58,2 | 0,60 |
| Başlık | 3,3 | 29,4 | 44,1 | 0,48 |
| **Referans aralığı (kanca)** | | 19,9 – 31,7 | 26,0 – 41,2 | 0,03 – 0,20 |

- **Oda en büyük pay.** Filmin 12 saniyesi odada geçiyor ve karoların %60'ından kenar geçiyor. Plan geniş, eşya çok
  (kanepe, lamba, saat, tablo, pencere ve şehir, perde, bitki, sehpa, kedi), her biri karede küçük. Referansın iç mekân
  kareleri özneyi büyük gösteriyor. Düzeltmek odayı baştan kurmak demekti. Baktık ve bilerek bıraktık: oda bize böyle daha güzel geldi.
- **Galaksi** binlerce noktadan, **yörünge** ışınlardan ve hap dizisi yörüngelerden kurulu; ikisi de bu ölçülerde yüksek.
- **Dünya sahnesi aralıkta.** Küçük yıldızlar 1.300'den 480'e inince kenarlı karo payı %37'den %31'e indi; aynı
  değişiklik yörünge sahnesini %64'ten %54'e indirdi.
- **Açık ince çizgi her sahnede yüksek.** Ölçü, 1080p'de yaklaşık 12 pikselden ince her açık şekli sayıyor: yıldız, yazı,
  parlama hapı, nesnelerin açık bandı, ışık izi. Kit'in açık bantları ve parlama hapları 4–10 piksel. Referansta bu payı
  neyin düşük tuttuğu (daha kalın bantlar mı, daha az parlama mı) ölçülmedi.
- Gövde aralıklarıyla (filmlerin tamamı) kıyaslayınca fark küçülüyor: orada sert kenar 25,7–35,9, kenarlı karo %34,1–46,6.

**Aralıkta olanlar**

- Renk aileleri: ilk sürümde mor ailesi %73,7, sıcak aile %17,8 idi. İkisi de ikinci sürümde aralığın içine ya da hemen
  kıyısına geldi.
- Ton, doygunluk, koyu ve açık zeminli kare payı, köşe / merkez parlaklığı, kontur (koyu ince çizgi), sert kesme sayısı,
  akan geçişin süresi.

**Ölçünün göremediği**

- Tablodaki hiçbir satır çizimin kalitesini ölçmüyor. Bağımsız bir kare kare inceleme, ölçümlerde görünmeyen 14 kusur
  buldu (bağlantılarda tek karelik sıçramalar, ayakta gibi okunan oturan figür, sahneden sahneye değişen etiket rengi).
  Hepsi düzeltildi.
- Ses ölçüldü ama dinlenmedi: miksin kulağa nasıl geldiğini bir insan doğrulamadı. Ölçülen: −15,4 LUFS, gerçek tepe
  −2,4 dBTP, zemin sesin 12,4 dB altında (referans 11,0–12,0). Ses aralığı 3,9 LU (referans 1,6–2,9): demoda sözsüz
  süre referanstan uzun, düzey o aralıklarda düşüyor.
