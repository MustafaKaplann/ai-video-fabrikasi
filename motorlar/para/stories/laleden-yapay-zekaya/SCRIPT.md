# Laleden yapay zekâya: filmin kâğıt üstündeki hâli

88,6 saniyelik örnek film. 1637'deki lale çılgınlığını anlatıyor ve aynı soruyu bugüne taşıyor: yapay zekâ da bir balon mu?
16:9, 1920 × 1080, 30 kare/sn. Bitmiş hâli `../../ornek/laleden-yapay-zekaya.mp4`.

- **0–24,1 sn: açılış.** Referansın ölçülmüş iskeleti: selamsız sahne, 1. yazı kartı, her cümleye bir resim, 2. yazı kartı.
- **24,1–55,6 sn: devam.** Skeç, bölünmüş ekran, harita, 3. kart, 3D planlar, tarih, sessiz açık artırma, bölüm kartı.
- **55,6–88,6 sn: 1. bölümün başı, gündüz.** Güneşli bahçe, öğleden sonra ışığı, akşamüstü.

Olgular ve kaynakları: `KAYNAKLAR.md`. Ekrandaki fiyatlar temsilî.

## Planlar

Zamanlar filmin son hâlindeki saniyeler. `story.js` içindeki `t0` / `t1` değerleri eski zaman çizelgesinde; film `zaman.js` ile
oynatılıyor (bkz. `../../SKILL.md`, "Hikâye dosyası").

| plan | zaman (sn) | sahne dosyası | ne görünüyor |
|---|---|---|---|
| s01a | 0,0–2,5 | `shots/s01_meyhane.js` (genis) | 1637, Haarlem, gece. Meyhanenin arka odası: satıcı parlayan lale soğanını kaldırıyor, alıcı kesesiyle eğiliyor. Geniş plan. |
| s01b | 2,5–3,9 | `shots/s01_meyhane.js` (orta) | Aynı masa, orta plan; kamera çok yavaş kayıyor. |
| s02 | 3,9–6,2 | `shots/s02_fanus.js` | Masadaki cam fanus, içinde kadife yastıkta kehribar rengi parlayan soğan; kamera fanusun çevresinde döner, yaklaşır. |
| s03 | 6,2–8,2 | kart | Yazı kartı: "Fiyatı: bir ev." |
| s04 | 8,2–9,4 | `shots/s04_kanal_evi.js` | Gece, 1637'de bir kanal: basamaklı alınlıklı dar tuğla ev, ışıklı pencereler, suda yansımalar. |
| s05 | 9,4–10,6 | `shots/s05_el_sikisma.js` | Mum ışığında masa: alıcı ile satıcı el sıkışıyor, isim etiketleri. |
| s06 | 10,6–12,3 | `shots/s06_toprak.js` | Karın üstünden aşağı dalış: kış toprağının kesiti, soğan hâlâ toprakta. |
| s07a | 12,3–13,7 | `shots/s07_senet.js` (yazi) | Senet: tüy kalemli bir el "Teslim: Yaz 1637" yazıyor. |
| s07b | 13,7–15,2 | `shots/s07_senet.js` (muhur) | Daha yakın: senede mühür basılıyor. |
| s08a | 15,2–16,5 | `shots/s08a_el_degistirme.js` | Mühürlü senet beş elden geçerek masa boyunca soldan sağa gidiyor. |
| s08b | 16,5–18,3 | `shots/s08b_vazolar.js` | Grafik yerine natürmort: gece bir pencere önünde dört cam vazo, Kasım 1636'dan Şubat 1637'ye; fiyat yükseliyor. |
| s09 | 18,3–21,9 | `shots/s09_fanus_cip.js` | Açılışın imza planı: fanustaki soğana itme, ışık ekranı doldurur; aynı fanusta artık bizim çip, karanlık bir veri merkezinde. |
| s10 | 21,9–24,1 | kart | Yazı kartı: "Bu sefer adı: yapay zekâ." |
| s11 | 24,1–27,8 | `shots/s11_skec.js` | Skeç, aynı meyhane masası: "Bu bir kâğıt mı?" / "Hayır efendim. Bu bir ev." |
| s12 | 27,8–31,1 | `shots/s12_bolunmus.js` | Bölünmüş ekran: solda 1637'nin alıcısı, sağda 2026'nın yatırımcısı; ikisi de "O zaman iki tane alayım." |
| s13a | 31,1–34,1 | `shots/s13_harita.js` (a) | Mum ışığında eski bir harita: lalenin yolu bir sap gibi İstanbul'dan uzanıyor. |
| s13b | 34,1–36,5 | `shots/s13_harita.js` (b) | Sap Viyana'ya, oradan Leiden'e ulaşıyor; her şehirde bir tomurcuk açılıyor. |
| s14 | 36,5–38,7 | kart | Yazı kartı: "Hikâyenin büyük kısmı abartı." |
| s15 | 38,7–41,0 | `shots/s15_kanal_evleri.js` | Gerçek 3D: gece kanal boyunca alçak poligonlu evler, ışıklı pencereler, suda yansıma. |
| s16a | 41,0–42,9 | `shots/s16_veri_merkezi.js` (koridor) | Bugünün veri merkezi: raf sıraları arasında alçak bir ilerleyiş, uzakta sıcak ışık saçan açık bir raf. |
| s16b | 42,9–44,9 | `shots/s16_veri_merkezi.js` (cip) | O rafta parlayan çip ve iple asılı "YAPAY ZEKÂ" etiketi. |
| s17 | 44,9–48,2 | `shots/s17_almanak.js` | Kış penceresinin önünde açık bir 1637 almanağı; rüzgâr sayfaları çeviriyor: Şubat 1637, Haarlem. |
| s18 | 48,2–51,9 | `shots/s18_muzayede.js` | Sessiz açık artırma: arkadan görülen sıralı teklifçiler, kürsüde soğanı kaldıran müzayedeci, duvarda saat. |
| s19 | 51,9–53,3 | `shots/s19_sonen_isik.js` | Aynı fanusta aynı soğanın ışığı söner; önde bir tokmak. |
| s20 | 53,3–55,6 | bolum | Bölüm kartı: "1. BÖLÜM · Rüzgâr Ticareti". |
| g01 | 55,6–58,1 | `shots/g01_bahce.js` (genis) | 1594, Leiden üniversite bahçesi, gündüz. Kamera duvarın üstünden bahçeye iner. |
| g02 | 58,1–60,4 | `shots/g02_clusius.js` (bahce) | Yaşlı Clusius bastonuna dayanıp tarhı gösteriyor, bahçıvan çalışıyor; isim etiketi. |
| g03 | 60,4–62,2 | `shots/g01_bahce.js` (acilis) | Hızlandırılmış: tarhlarda laleler açıyor. |
| g04 | 62,2–64,2 | `shots/g04_alevli.js` | Makro: tek bir alevli lale açıyor, güneş yaprakların arkasında. |
| g05 | 64,2–66,1 | kart | Yazı kartı: "Sebebi: bir virüs." |
| g06 | 66,1–68,4 | `shots/g02_clusius.js` (buyutec) | Clusius büyüteçle alevli laleye eğiliyor, şaşkın. |
| o01 | 68,4–71,0 | `shots/o01_tuccar.js` | Altın ikindi: zengin bir tüccar bahçesindeki tek alevli laleyi iki konuğuna gösteriyor. |
| o02 | 71,0–73,0 | `shots/o02_ressam.js` | Pencere ışığında bir ressam alevli laleyi lale kitabına suluboyayla çiziyor. |
| o03 | 73,0–74,8 | `shots/g01_bahce.js` (solma) | Aynı bahçe, hızlandırılmış: yapraklar düşer, tarhlar boşalır, ışık soğur. |
| o04 | 74,8–76,8 | `shots/g01_bahce.js` (kis) | Bahçe kışın: çıplak toprak, isim kazıkları, hafif kar. |
| o05 | 76,8–78,4 | `shots/o05_kapi.js` | Haarlem'de bir kış öğleden sonrası: alıcı donmuş tarha bakıyor; görecek bir şey yok. |
| o06 | 78,4–80,3 | kart | Yazı kartı: "Gördüğü: bir resim." |
| o07 | 80,3–82,2 | `shots/o02_ressam.js` (katalog) | Satıcı alıcıya lale kitabını açıyor; alıcının yüzü aydınlanıyor. |
| a01 | 82,2–85,0 | `shots/a01_sokak.js` | Akşamüstü, karlı bir Haarlem sokağı: sıcak meyhane pencereleri, içeri giren insanlar; etiket "HAARLEM · KIŞ 1636". |
| a02 | 85,0–88,6 | `shots/a01_sokak.js` (ruzgar) | Bir rüzgâr: senetler meyhaneden uçup çatıların üstünden akşam göğüne gidiyor. Film burada biter. |

## Anlatım

Tek anlatıcı, Google AI Studio ile üretilmiş yapay zekâ sesi. Her satır `voice/satir/<satır>.wav`. Skeçteki karakterler aynı
sesin perdesi kaydırılarak konuşuyor: alıcı ×1,19, satıcı ×0,84, yatırımcı ×0,92 (`voice/ses.json`).

| satır | başlar (sn) | kim | metin |
|---|---|---|---|
| L01a | 0,3 | anlatıcı | Bin altı yüz otuz yedi, Hollanda. |
| L01b | 2,5 | anlatıcı | Bir meyhanede bir adam, bir lale soğanı satıyor. |
| L02a | 5,4 | anlatıcı | Anlatılana göre fiyatı: |
| L02b | 7,0 | anlatıcı | kanal kıyısında bir ev. |
| L03a | 8,5 | anlatıcı | Alıcı ile satıcı el sıkıştı. |
| L03b | 10,4 | anlatıcı | Ama soğan hâlâ topraktaydı. |
| L04 | 12,4 | anlatıcı | Satılan şey, yazın teslim edilecek bir kâğıttı. |
| L05 | 15,4 | anlatıcı | Ve o kâğıt el değiştirdikçe, fiyatı yükseldi. |
| L06a | 18,5 | anlatıcı | Yaklaşık dört yüz yıl sonra, |
| L06b | 20,4 | anlatıcı | aynı ışık yine yanıyor. |
| L07 | 22,1 | anlatıcı | Bu sefer adı: yapay zekâ. |
| K01 | 24,7 | alıcı (1637) | Bu bir kâğıt mı? |
| K02a | 25,9 | satıcı | Hayır efendim. |
| K02b | 27,1 | satıcı | Bu bir ev. |
| K03 | 27,9 | alıcı (1637) | O zaman iki tane alayım. |
| K04 | 29,7 | yatırımcı (2026) | O zaman iki tane alayım. |
| L08a | 31,5 | anlatıcı | Lale aslında buralı değildi. |
| L08b | 33,5 | anlatıcı | İstanbul'dan Viyana'ya, oradan Leiden'e gitti. |
| L09 | 36,1 | anlatıcı | Ama bildiğimiz hikâyenin büyük kısmı abartı. |
| L10 | 39,1 | anlatıcı | Gerçekte ne olduğunu göreceğiz. |
| L11a | 41,2 | anlatıcı | Ve bugün aynı sorunun, |
| L11b | 42,9 | anlatıcı | neden yapay zekâ için sorulduğunu. |
| L12a | 45,0 | anlatıcı | Ama önce: Şubat, bin altı yüz otuz yedi. |
| L12b | 47,7 | anlatıcı | Haarlem. |
| L13a | 48,4 | anlatıcı | Bir açık artırma. |
| L13b | 49,8 | anlatıcı | Ve kimse teklif vermiyor. |
| D01 | 55,9 | anlatıcı | Bin beş yüz doksan dört, Leiden. |
| D02 | 57,8 | anlatıcı | Botanikçi Clusius, üniversite bahçesinde ilk laleleri açtırıyor. |
| D03a | 62,2 | anlatıcı | Bazıları alev desenli açıyor. |
| D03b | 64,2 | anlatıcı | Sebebi bir virüs; ama bunu o zaman kimse bilmiyor. |
| D04 | 67,3 | anlatıcı | Zengin tüccarlar desenli laleyi bahçesinde sergiliyor, resmini yaptırıyor. |
| D05a | 72,4 | anlatıcı | Ama lale yılda birkaç hafta açıyor. |
| D05b | 74,9 | anlatıcı | Kışın bahçede yalnızca toprak var. |
| D06a | 77,0 | anlatıcı | Alıcı soğanı göremiyor. |
| D06b | 78,7 | anlatıcı | Ona bir resim gösteriliyor. |
| D07a | 80,4 | anlatıcı | Bin altı yüz otuz altı kışında, |
| D07b | 82,6 | anlatıcı | pazarlık meyhanelere taşınıyor. |
| D08a | 84,5 | anlatıcı | Hollandalılar buna bir ad takıyor: |
| D08b | 86,5 | anlatıcı | rüzgâr ticareti. |
