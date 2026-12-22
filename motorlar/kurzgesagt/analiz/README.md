# Kurzgesagt analizi

Kanal: **Kurzgesagt – In a Nutshell** (@kurzgesagt). 16:9 düz vektör açıklayıcı filmler, 25,8 milyon abone.
Tarih: 17 Kasım 2026. Thumbnail analizi kapsam dışı.

## Ne incelendi

| Ne | Kaç tane | Nasıl |
|---|---|---|
| Kanalın en yeni videoları, yakından | 4 | Görüntü kare kare, ses kanalı ve altyazı ölçüldü |
| Kanalın en yeni videoları, başlık ve sayılarıyla | 30 (26 film, 4 kısa duyuru) | Konu, başlık, süre, izlenme |

| Kod | Video | Süre | Yayın | İzlenme |
|---|---|---|---|---|
| k01 | Dying Is Complicated | 14:00 | 10 Kasım 2026 | 4,96 M |
| k02 | How I Survived Late-Stage Cancer (A Fun Story) | 14:54 | 27 Ekim 2026 | 8,80 M |
| k03 | You Will Only Like Half of This Video | 3:34 | 20 Ekim 2026 | 5,85 M |
| k04 | We Finally Know More About Humanity's First Civilization | 17:31 | 8 Ekim 2026 | 12,42 M |

k03 bir film değil, takvim tanıtımı: ilk 73 saniyesi kanca, gerisi tanıtım.

**Pencereler**

- **Kanca:** görüntü raporunda videonun ilk 60 saniyesi. Metin raporunda anlatıcının başlığı okuduğu ana kadar olan kısım (58–118 sn). Ses raporu aynı pencereyi kullanır; yalnızca k02'de 98. saniyede keser.
- **Film:** videonun mağaza ve sponsor bölümleri dışında kalan tamamı.
- **Aralık:** dört videonun en küçük ve en büyük değeri.

## Raporlar

| Rapor | İçerik |
|---|---|
| [gorsel.md](gorsel.md) | Görüntünün kare kare ölçümü: hareket, kamera, kurgu, ton, renk, yüzey. Örnek filmin sütunu referansın yanında |
| [ses.md](ses.md) | Ses kanalının ölçümü: düzey, ses ve zemin, spektrum, müzik, efektler, stereo, kancanın sonu |
| [script.md](script.md) | Dört kancanın satır satır dökümü, sayılar, gövde yapısı, 40 saniyelik kanca reçetesi |
| [kanal_konu_baslik.md](kanal_konu_baslik.md) | Konu grupları, başlık kalıpları, süre, yükleme düzeni |

Ham veri `veri/` klasöründe: `gorsel_k0?.json`, `gecis_k0?.json`, `ses_k0?.json`, `metin.json`, `kanal.json`. Örnek filmin kendi ölçümleri `gorsel_bizim_*.json` ve `gecis_bizim_*.json`.

Ölçüm araçları paylaşılmıyor, ölçüm verileri `veri/` içinde.

## Bulgular

**Görüntü** (hepsi [gorsel.md](gorsel.md))

1. **Görüntü iki modda çalışıyor.** Üç kanca koyu ağırlıklı: koyu zeminli kare %72,5–100, çok koyu piksel %31,8–36,4, köşe parlaklığı merkezin 0,32–0,48'i. k02'nin kancası açık: açık zeminli kare %75,0, çok koyu piksel %0,4. Filmlerde koyu zeminli kare %42,5–74,9.
2. **Kontur yok.** Koyu ince çizgi kancada piksellerin %0,03–0,14'ü, filmde %0,07–0,18'i.
3. **Az renk, büyük sakin alan.** Kancada en yaygın dört renk karenin %43,1–73,5'i. Karenin %90'ı 14–38 renk kutusuna sığıyor. Karoların yalnızca %26,0–41,2'sinden kenar geçiyor.
4. **Renk geçişi koyu modun işi.** Kenarsız alanlarda renk geçişi taşıyan karo koyu kancalarda %23,5–45,6, açık kancada %1,0.

**Hareket ve kamera** ([gorsel.md](gorsel.md))

5. **Hep bir şey oynuyor, ama her kare değil.** Videolar 60 kare/sn. Kancada saniyelerin %93,3–96,7'sinde hareket var; karelerin %23,0–26,8'i bir öncekinin aynısı. Kareden kareye değişen piksel ortalama %1,85–3,49.
6. **Kamera zamanın yarısından fazlasında hareketli.** Kancada sabit %30,8–46,6, kayma %30,1–48,0, itme %19,8–31,5, çekme %13,1–34,8. Zoom hızı ortanca saniyede %7,4–12,6.

**Kurgu** ([gorsel.md](gorsel.md))

7. **Planlar uzun.** İki görüntü değişimi arasında ortanca 5,9–11,8 sn (kanca), 5,2–8,7 sn (film). Kancada 10 saniyede 0,17–1,33 sert kesme ve 0,17–0,50 akan geçiş var.
8. **Sert kesme çoğunlukta.** Filmde değişimlerin %46,4–84,8'i sert kesme. Akan geçiş kısa: ortanca 0,23–0,30 sn.

**Renk** ([gorsel.md](gorsel.md))

9. **Renk doygun ve mor ağırlıklı.** Kancada Lab kroma ortanca 28,5–47,5; mor, lacivert ve pembe ailesi %39,6–64,4; sıcak renkler %5,4–12,3. Bir karede renk çemberinin 24 diliminden 3–5'i var.

**Ses** (hepsi [ses.md](ses.md), dört kanca)

10. **Düzey hep aynı.** −14,8 ile −16,2 LUFS; ses aralığı 1,6–2,9 LU; gerçek tepe −2,3 ile −3,1 dBTP.
11. **Zemin sesin 11–12 dB altında ve ses susunca yükselmiyor.** Fark 11,0–12,0 dB. Kısma için üç ayrı tahmin de küçük: çoğunlukla 0–2 dB, en çok 4 dB.
12. **Zemin alçak frekansta, ton minör.** Boşluklardaki gücün %79–85'i 250 Hz'in altında; 4 kHz'in üstü %0,5'ten az. Üç kanca minör tonda (G, D#, E). Tempo 93–135 vuruş/dk.
13. **Anlatıcı neredeyse hiç susmuyor; başlıkta ses sıçramıyor.** Kancanın %70–84'ü konuşma; 0,6 saniyeden uzun boşluklar sürenin %4–22'si. Başlık anında düzey farkı −0,2 ile +0,9 dB.

**Metin** (hepsi [script.md](script.md))

14. **Kanca uzun ve hep aynı iskelette.** 58–118 sn. Sıra: sahne ya da iddia, bedel, olumsuzlama, "ama" dönüşü, davet, sesli başlık. Olumsuzlama listesi dört kancanın dördünde var. Davet kancanın %84–88'inde başlıyor; başlıktan önce 1,4–1,8 sn boşluk var.
15. **Hız sabit.** Filmde saniyede 2,52–2,54 kelime, kancada 2,16–2,47. Sözsüz pay filmde %14,5–15,5. Kanca başına en çok bir soru ve 0–4 sayı var.
16. **Yaklaşık 50 saniyede bir yeni fikir.** Vuruş süresi ortanca 48–54 sn; 2–5 dakikada bir sesli bölüm başlığı.

**Konu ve başlık** (hepsi [kanal_konu_baslik.md](kanal_konu_baslik.md), 26 film)

17. **En güvenli konu uzay.** 7 film, ortanca 8,6 milyon izlenme, en zayıfı 4,5 milyon. Beden en kalabalık grup (11 film) ama ortancası 4,8 milyon: bir insanın hikâyesi 15,1 milyon, "vücut nasıl çalışır" 3,7 milyon.
18. **Kazanan başlık bir haber cümlesi.** Olay bildiren fiilli 5 başlığın ortancası 12,4 milyon; "X is + sıfat" kalıbındaki 7 başlığın 5,0 milyon. "You / Your" geçen başlıklar 3,7 milyon, geçmeyenler 7,1 milyon. 26 başlığın yalnızca birinde sayı var.

**Örnek film**

19. **Örnek film her ölçüde referans aralığında değil.** Hangi ölçülerde dışarıda kaldığı [gorsel.md](gorsel.md) sonundaki tabloda.

## Ölçülemeyen ve doğrulanamayanlar

**Görüntü**
- Kamera hızları kaba basamaklarla ölçüldü: zoom ortancası dört videoda yalnızca iki değer alıyor (7,44 ve 12,62). "Yaklaşık %7" diye okunmalı.
- Renk ailesi ölçüsü doygun laciverti mor sayıyor. "Mor ağırlıklı" bulgusu bu tanımla birlikte okunmalı.
- Ölçülmeyenler: alan derinliği, hale sayısı ve boyutu, karakterlerin hareketi, yazı tipi ve etiket boyutları.
- Nesnelerin nasıl boyandığı (düz dolgu, koyu bant, açık bant) ve karakterlerin yapısı karelerden gözle okundu.

**Ses**
- Müzik ile efekt ayrılamadı; sayılar ikisinin toplamı.
- Konuşmanın altındaki orta ve tiz efektler sayılamadı.
- Kısmanın kesin değeri yok; üç dolaylı tahmin var.
- Yarı ya da çift tempo, majör ile ilgili minör ayrılamadı.
- 10 milisaniyeden kısa ataklar ve 16 kHz'in üstü ölçülemedi. Çalgı türü ve yankı ölçülmedi.

**Metin**
- Kelime saatleri otomatik altyazıdan geliyor ve 0,1 saniyeye yuvarlak.
- Vuruş sınırları ve "ne yapıyor" etiketleri bir okuma, ölçüm değil.
- Dört video küçük bir örnek: k02 kişisel bir hikâye, k03 bir tanıtım.
- Türkçe kelime bütçesi (40 saniyeye 60–74 kelime) tahmin.

**Kanal**
- 30 videonun 22'sinde izlenme iki haneye yuvarlak, yayın tarihi yaklaşık.
- Konu grupları başlıklara bakılarak elle atandı.
- Başlık kalıplarının etkisi videoların yaşından ayrılamıyor: en yeni 7 filmin ortancası 11,0 milyon, daha eski 19 filmin 5,2 milyon.

**Kapsam dışı**
- Thumbnail analizi.
- Kanalın kendi videolarının yorumları.
