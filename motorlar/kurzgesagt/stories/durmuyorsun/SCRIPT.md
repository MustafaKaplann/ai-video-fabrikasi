# Hiç Durmuyorsun

40 saniyelik hook. 16:9, 1920 × 1080, 60 kare/sn. Düz vektör açıklayıcı stilinde, tek anlatıcı.

## Fikir

Kanepede kıpırdamadan oturuyorsun. Oysa altındaki gezegen dönüyor, gezegen Güneş'in çevresinde koşuyor, Güneş de galaksinin içinde ilerliyor.

Film bunu dört adımda gösteriyor:

1. **Oda.** Duran bir şey gibi görünen sen.
2. **Üç hız.** Her adımda kamera geri çekiliyor, hız büyüyor: 1.300 km/sa, 107.000 km/sa, 230 km/sn.
3. **Kanıt.** Bir sayaç, tek bir cümle söylenirken kaç kilometre gidildiğini sayıyor.
4. **Sonuç.** O noktaya dönüş yok. Odaya dönüyoruz, davet geliyor, başlık iniyor.

Anlatıcı izleyiciye "sen" diyor. Her sayı söylendiği anda ekrana geliyor.

## Metin (69 kelime)

| # | Satır | Başlangıç | Süre | Kelime |
|---|---|---|---|---|
| L01 | Şu an hiç kıpırdamadan oturuyorsun. | 0,70 sn | 1,97 sn | 5 |
| L02 | Ya da öyle sanıyorsun. | 3,70 sn | 0,94 sn | 4 |
| L03 | Altındaki gezegen dönüyor: saatte bin üç yüz kilometre. | 6,40 sn | 3,92 sn | 8 |
| L04 | O gezegen Güneş'in çevresinde koşuyor: saatte yüz yedi bin kilometre. | 11,48 sn | 4,20 sn | 10 |
| L05 | Güneş de galaksinin içinde ilerliyor: saniyede iki yüz otuz kilometre. | 16,86 sn | 4,19 sn | 10 |
| L06 | Bu cümle bittiğinde, başladığın yerden bin kilometre uzakta olacaksın. | 22,15 sn | 3,85 sn | 9 |
| L07 | Ve o noktaya bir daha asla dönmeyeceksin. | 27,60 sn | 2,16 sn | 7 |
| L08 | Evrende durak yok, mola yok, sabit bir nokta yok. | 30,80 sn | 3,65 sn | 9 |
| L09 | Gel, nereye gittiğimize birlikte bakalım. | 34,90 sn | 1,56 sn | 5 |
| L10 | Hiç durmuyorsun. | 37,90 sn | 0,71 sn | 2 |

- **Başlangıç:** satırın ses dosyasının filme konduğu an (`story.js` içindeki `LINES`). Dosyanın başında 0,08 sn boşluk var; söz o kadar sonra duyuluyor.
- **Süre:** sözün kendisi, baştaki ve sondaki boşluk hariç (`voice/satir/sureler.json`).
- **Toplam söz:** 27,2 sn. Konuşurken saniyede 2,5 kelime. Filmin %32'si sözsüz.
- **En uzun sözsüz aralık:** 1,8 sn (L02 ile L03 arası, kamera pencereden çıkarken).

Bu tablo ile `story.js` arasında fark görürsen `story.js` geçerlidir.

**Ses:** tek anlatıcı, yapay zekâ sesi (Google AI Studio). On satır tek seferde üretildi, sonra duraklardan bölündü. Ayarlar ve nedenleri `voice/ses_tarifi.md` içinde. Satırlar `voice/satir/L01.wav` … `L10.wav`. Bir satırı yeniden okutursan `story.js` içinde yalnızca `LINES` ve `SHOTS` zamanları değişir; sahneler vuruşlarını oradan hesaplar.

## Planlar (8 plan, 7 sahne dosyası)

Kurguda 7 bağlantı var: 6'sı akan geçiş olarak tasarlandı, 1'i sert kesme (yalnızca başlıkta). Ölçümün bunlardan kaçını geçiş saydığı `analiz/gorsel.md` içinde.

| Saniye | Plan | Söz | Ekranda | Sonraki plana nasıl bağlanıyor |
|---|---|---|---|---|
| 0–5,9 | `oda` (`oda.js`) | L01, L02 | Gece, oda. Kanepede telefona bakan sen. Lambanın ışık konisi, pencerede ay ve şehir, halıda kedi, duvarda her saniye tıklayan saat. Kamera yavaşça yaklaşıyor. "Öyle sanıyorsun" derken oda kıpırdanıyor: perdeler, bitki, kedinin kuyruğu. Sen başını kaldırıyorsun, telefon kucağına iniyor. | Son 0,7 saniyede mercek pencereden Ay'a uçuyor. Ay'ın kremi büyüyüp kareyi kaplıyor; son kare düz krem. |
| 5,9–11,08 | `dunya` (`dunya.js`) | L03 | İlk kare düz krem. Krem, gece tarafındaki tek bir pencere ışığının üstüne kapanan bir daire oluyor (0,36 sn). Mercek o ışıktan geri çekiliyor; Dünya kareye giriyor ve dönüyor. Türkiye'nin üstüne "Sen" iğnesi iniyor. Enlem boyunca bir ok uzuyor, yanında etiket: **1.300 km/sa**, altında "Türkiye'nin enleminde". | Son 0,45 saniyede mercek geri uçuyor. Dünya küçülüp karenin sağında, kararlaştırılmış bir yerde duruyor (`JOIN`). |
| 11,08–16,46 | `yorunge` (`yorunge.js`) | L04 | Aynı Dünya, aynı uzay; mercek hâlâ geri uçuyor. Solda Güneş: haleler, ışınlar, kenarında alev kemerleri. Yörüngeler küçük haplardan çizgiler. Dünya arkasında ışık izi bırakarak koşuyor. Sağ altta kıyas: "Yolcu uçağı · 900 km/sa". Sonra Dünya'ya bağlı etiket: **107.000 km/sa**. | Son 0,45 saniyede mercek 50 kat geri çekiliyor. Güneş karenin ortasında tek bir parlak nokta kalıyor. |
| 16,46–21,75 | `galaksi` (`galaksi.js`) | L05 | Önceki sahnenin göğü 0,34 saniyede incelip kayboluyor; altından galaksi çıkıyor. O nokta, eğik görünen Samanyolu'nun bir yıldızı oluyor. Sarmal kollar binlerce noktadan; ortada katmanlı, parlayan çekirdek. Güneş'in üstüne "Buradasın" iğnesi iniyor. Güneş'in gideceği yol parlayan bir ok olarak uzuyor. Etiket: **230 km/sn**. | İğnenin dibinden krem bir daire büyüyor ve kareyi kaplıyor. Son kareler düz krem. |
| 21,75–27,35 | `sayac` (`sayac.js`) | L06 | Filmin tek açık renkli sahnesi: krem zeminde düz bir bilgi kartı. Sayaç cümleden 0,3 sn önce başlıyor: 0 km'den, saniyede 230 km. Kanepe, 50 km'lik haplardan bir yolun üstünde kayıyor; geçtiği haplar mora dönüyor. 350 km'de bir işaret: "İstanbul → Ankara · 350 km". 1.000 km'de bayrak dikiliyor, sayaç zıplıyor. | Son 0,3 saniyede kartın parçaları küçülüp kayboluyor, kanepe sağdan çıkıyor; son kare düz krem. Sonraki sahnede krem, "Başladığın yer" işaretinin üstüne kapanan bir daire oluyor (0,4 sn). |
| 27,35–30,4 | `sarmal` (`sarmal.js`) | L07 | Güneş arkasında ateşten bir kuyrukla sağ üste uçuyor. Üç gezegen çevresinde dönerken arkalarında sarmal izler bırakıyor; Dünya'nın yanında "Sen" etiketi. Sol altta kesik çizgili bir halka: "Başladığın yer". Plan boyunca küçülüp soluyor. | Son 0,4 saniyede mercek Dünya'ya dalıyor; Dünya'nın ışığı kareyi kaplıyor. Son kare düz, çok açık mavi. |
| 30,4–36,7 | `oda2` (`oda.js`, `draw2`) | L08, L09 | Aynı oda; açık renkli ışık 0,3 saniyede dağılıyor. Pencerede yıldızlar artık çizgi çizgi akıyor. "Durak", "mola", "sabit bir nokta" derken üç rozet beliriyor (durak tabelası, duraklat işareti, harita iğnesi); her "yok"ta biri sola süpürülüyor. "Gel…" derken mercek yüze yaklaşıyor. | Sert kesme. |
| 36,7–40 | `baslik` (`baslik.js`) | L10 | Başlık kartı: laciverten mora inen gece, yana akan yıldızlar. Uçan kanepe amblem. **HİÇ** ve **DURMUYORSUN** harf harf soldan gelip konuyor (1,2 saniyede tamam). Altında sağa yürüyen haplardan bir çizgi. Başlık durmuyor, yavaşça sağa kayıyor. Anlatıcı başlığı okuyor. | Film biter. |

## Vuruşlar: ekrandaki şey sözün neresine bağlı

Sahneler zamanı elle yazılmış saniyelerden değil, satırın başladığı andan hesaplar. Aşağıdaki sayılar sahne dosyalarındaki sabitlerdir.

| Plan | Vuruş | Satır başından sonra | Filmde |
|---|---|---|---|
| `oda` | Oda kıpırdanıyor, baş kalkıyor | L02 + 0,5 sn | 4,2 sn |
| `dunya` | "Sen" iğnesi | L03 + 0,1 sn | 6,5 sn |
| `dunya` | Ok, hemen ardından 1.300 km/sa | L03 + 2,45 sn | 8,85 sn |
| `yorunge` | Yolcu uçağı | L04 + 1,4 sn | 12,9 sn |
| `yorunge` | 107.000 km/sa | L04 + 2,75 sn | 14,2 sn |
| `galaksi` | "Buradasın" iğnesi | L05 + 0,28 sn | 17,1 sn |
| `galaksi` | Güneş'in yolu uzamaya başlıyor | L05 + 1,6 sn | 18,5 sn |
| `galaksi` | 230 km/sn | L05 + 2,75 sn | 19,6 sn |
| `sayac` | Sayaç ve kanepe başlıyor | L06 − 0,3 sn | 21,85 sn |
| `sayac` | İstanbul → Ankara · 350 km | L06 + 1,22 sn | 23,4 sn |
| `sayac` | 1.000 km bayrağı | L06 + 4,05 sn | 26,2 sn |
| `sarmal` | "Sen" etiketi | L07 + 0,3 sn | 27,9 sn |
| `oda2` | Üç rozet | L08 + 0,6 / 1,55 / 2,65 sn | 31,4 / 32,35 / 33,45 sn |
| `oda2` | Rozetler süpürülüyor | L08 + 1,1 / 1,9 / 3,35 sn | 31,9 / 32,7 / 34,15 sn |
| `baslik` | Son harf yerinde | plan başı + 1,16 sn | 37,86 sn |

Sayının söylendiği an kayıttan okundu, tahmin edilmedi. İlk taslaklarda etiketler 0,3–0,5 sn kayıktı.

## Etiket renkleri

Bir renk bütün filmde tek bir anlam taşıyor.

| Renk | Anlam | Nerede |
|---|---|---|
| Pembe plaka, beyaz yazı | Sen | "Sen" (`dunya`, `sarmal`), "Buradasın" (`galaksi`), iğneler |
| Sarı plaka, koyu yazı | Bir hız ya da mesafe sayısı | 1.300 km/sa, 107.000 km/sa, 230 km/sn, 1.000 km bayrağı |
| Mor plaka, beyaz yazı | Başladığın yer | `sayac` ve `sarmal` |
| Koyu mor plaka | Kıyas | "Yolcu uçağı · 900 km/sa", "İstanbul → Ankara · 350 km" |

Üç ana sayı etiketi aynı boyda: 64 px.

## Olgular

| İddia | Dayanak | Filmdeki karar |
|---|---|---|
| Dünya dönüyor: saatte 1.300 km | Ekvatorda dönüş hızı yaklaşık 1.670 km/sa. Hız enlemle azalır: 1.670 × cos 39° ≈ 1.300 km/sa. 39° kuzey, Türkiye'nin ortasından geçen enlem. | Ekranda "Türkiye'nin enleminde" yazıyor. Sayı başka enlemde tutmaz. |
| Dünya Güneş'in çevresinde: saatte 107.000 km | Yörünge hızı ortalama 29,8 km/sn. 29,8 × 3.600 ≈ 107.000 km/sa. | Yuvarlak sayı söylendi. |
| Yolcu uçağı: 900 km/sa | Kıyas için yuvarlak bir seyir hızı. | Yalnızca ekranda, sözde yok. Kaynakla doğrulanmadı. |
| Güneş galaksinin içinde: saniyede 230 km | Güneş'in galaksi merkezi çevresindeki hızı yaklaşık 230 km/sn. | "Yaklaşık" bir değer; yuvarlak söylendi. |
| "Bu cümle bittiğinde bin kilometre" | Cümleyi söylemek 3,85 sn sürüyor. 230 km/sn ile bu sürede 885 km gidilir. 1.000 km için 4,35 sn gerekir. | Sayaç cümleden 0,3 sn önce başlıyor (`sayac.js` içindeki `LEAD`) ve 1.000'e cümle bittikten yaklaşık 0,1 sn sonra varıyor; bayrak o anda dikiliyor. Sayaç cümleyle aynı anda başlasaydı cümlenin sonunda 885 km gösterirdi. |
| İstanbul → Ankara: 350 km | Kuş uçuşu mesafe, yuvarlak. Kara yolu daha uzun. | Yalnızca ekranda, ölçü çubuğu olarak. |
| "O noktaya bir daha asla dönmeyeceksin" | Güneş galaksinin içinde ilerlediği için Dünya'nın yolu kapalı bir çember değil, uzayan bir sarmal. | Sarmal sahnesi bir şema: yörünge boyutları, tur süreleri ve bakış açısı ölçekli değil. |
| "Sabit bir nokta yok" | Hız hep bir şeye göre ölçülür; mutlak durağan bir nokta tanımlı değil. | Olumsuzlama listesinin üçüncü maddesi. |

**Üç hız toplanmaz.** Her biri başka bir şeye göre ölçülüyor: dönüş hızı Dünya'nın merkezine göre, yörünge hızı Güneş'e göre, 230 km/sn galaksinin merkezine göre. Film bu yüzden hiçbir yerde toplam vermiyor; sayaç yalnızca 230 km/sn ile sayıyor.

Pakette kaynakça dosyası yok. Sayılar yaygın ders kitabı değerleri. Kendi filmini yayınlamadan önce her sayıyı güncel bir kaynaktan doğrula ve kaynağı açıklamaya yaz.

## Metin reçeteye nasıl uyuyor

Reçete `analiz/script.md` içinde: referans kanalın dört kancasından çıkan kalıplar ve bunların 40 saniyeye sıkıştırılmış hâli.

| `script.md` içindeki kural ya da kalıp | Bu metinde |
|---|---|
| İlk cümle kısa, şimdiki zamanda, izleyiciye dönük. Selam ve konu tanıtımı yok. | "Şu an hiç kıpırdamadan oturuyorsun." 5 kelime. |
| İlk sayı ilk 10 saniyede, gündelik bir birimle. | "Saatte bin üç yüz kilometre" 9. saniyede. Birim km/sa. |
| Kancada en çok 2–4 sayı. | 4 sayı söyleniyor: 1.300, 107.000, 230, 1.000. |
| En çok bir soru. | Soru yok. Referans kancaların ikisinde de yok. |
| İki nokta ile açıklama: önce kurulum, sonra cevap. | L03, L04 ve L05 bu kalıpta. |
| Bir olumsuzlama listesi. | "Durak yok, mola yok, sabit bir nokta yok." |
| Yönü çeviren tek bir dönüş cümlesi. | "Ya da öyle sanıyorsun." Reçete "Ama" ile başlatıyor; burada "Ya da". |
| Kancayı "biz" diliyle bir davet bitirir, kancanın son %15'inde. | "Gel, nereye gittiğimize birlikte bakalım." 34,9. saniyede, filmin %87'sinde. |
| Davetten sonra 1,4–1,8 sn boşluk, sonra sesli başlık. | L09 ile L10 arasında 1,4 sn boşluk. Sonra "Hiç durmuyorsun." |
| Sürenin en az %15'i sözsüz; tek boşluk 1,8 saniyeyi geçmesin. | %32 sözsüz. En uzun boşluk 1,8 sn. |
| 40 saniye için 60–74 Türkçe kelime (tahmin, ölçüm değil). | 69 kelime. |
| Bir ya da iki cümle 5 kelimenin altında. | L02 (4 kelime) ve L10 (2 kelime). |

**Reçeteden ayrıldığı yerler**

- Reçetenin 6. vuruşu büyük bir sayıyla kimlik benzetmesi ister ("sen aslında … bir toplumsun"). Bu metin onun yerine canlı bir deney koyuyor: "Bu cümle bittiğinde…".
- Sözsüz pay %32. Referans kancalarda %11–24. Boşlukları geçişler dolduruyor.
- Tek bir benzetme ailesi kurulmadı. Metin benzetme yerine ölçü kullanıyor.
