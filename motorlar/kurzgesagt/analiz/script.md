# Kurzgesagt: script analizi

Kaynak: kanalın en yeni dört videosunun altyazıları (17 Kasım 2026). Metin ve noktalama kanalın kendi altyazısından, kelime saatleri otomatik altyazıdan alındı; iki liste kelime kelime hizalandı (eşleşme %97–99). Sayılar `veri/metin.json` içinde.

| Kod | Video | Süre | Yayın |
|---|---|---|---|
| k01 | Dying Is Complicated | 14:00 | 10 Kasım 2026 |
| k02 | How I Survived Late-Stage Cancer (A Fun Story) | 14:54 | 27 Ekim 2026 |
| k03 | You Will Only Like Half of This Video | 3:34 | 20 Ekim 2026 |
| k04 | We Finally Know More About Humanity's First Civilization | 17:31 | 8 Ekim 2026 |

k03 normal bir film değil: ilk 73 saniyesi kanca, kalan 2 dakika 20 saniyesi takvim tanıtımı. Onu yalnızca kanca için kullandım.

**Ölçüm kuralları**
- **Kanca:** ilk kelimeden, anlatıcının başlığı ya da ilk bölüm başlığını sesli okuduğu ana kadar.
- **Sessizlik:** iki kelimenin başlangıcı arasındaki süre 0,6 saniyeyi geçiyorsa aşan kısım. Müzik ve efekt bu sürelerde devam ediyor. Kısa nefesler konuşma sayılıyor, yani gerçek duraklama biraz daha fazla.
- **Sayı:** rakamla yazılan her sayı ve yazıyla "iki…on iki, yarım, yüzlerce, milyon, trilyon" türü sözler. "Bir" ve sıra sayıları sayılmadı.
- Filmlerden doğrudan alıntıyı bilerek tek cümleyle sınırladım. Diğer satırlar Türkçe özet.

## Bir videonun zaman haritası

| Parça | k01 | k02 | k04 |
|---|---|---|---|
| Ön duyuru (canlı çekim, mağaza) | 0:00–0:12 | yok | yok |
| Kanca | 0:12–1:10 (58 sn) | 0:00–1:58 (118 sn) | 0:00–1:20 (80 sn) |
| Sesli başlık | 1:10 başlık sorusu | 1:58 ilk bölüm başlığı | 2:56 ilk bölüm başlığı |
| Ön kabul (gövdeden önce kurulan fikir) | yok | yok | 1:20–2:56 (95 sn) |
| Gövde | 1:14–12:13 | 1:58–10:32 | 2:56–14:57 |
| Film içi sponsor arası | 2:30–3:49 (80 sn) | yok | 2:38'de iki cümlelik takvim anması |
| Kapanış | 12:13–12:42 (29 sn) | 10:32–12:13 (101 sn) | 14:57–15:41 (45 sn) |
| Film sonrası sponsor | yok | 12:13–13:48 (96 sn) | yok |
| Mağaza bölümü | 12:42–13:43 (61 sn) | 13:48–14:38 (50 sn) | 15:41–17:16 (94 sn) |
| Son kart | 13:43–14:00 | 14:38–14:54 | 17:16–17:31 |
| Reklamsız film süresi | 11:10 | 12:13 | 15:41 |
| Reklam ve mağaza payı | %18 | %16 | %9 |

## Kanca: dört açılış, satır satır

Saatler videonun başından. Kelime sayıları İngilizce metne göre.

### k01: ölüm (0:12–1:10)

| Saat | Kelime | Ne yapıyor | İçerik (özet) |
|---|---|---|---|
| 0:12 | 12 | Soğuk açılış görüntüsü, "sen" | Kalbin son kez atıyor. Sonra hiçbir şey. |
| 0:21 | 10 | İlk sayı, gündelik birimle | Kanın saatte 5 km'den sıfıra iniyor. |
| 0:26 | 18 | Gerilimi uzatma | Bir an hiçbir şey değişmiyor. Hâlâ uyanıksın. |
| 0:34 | 11 | Bedensel ayrıntı | Akciğerlerin doluyor, göğsün kalkıyor. |
| 0:37 | 13 | Tehdit ("Ama…") | Ölüm zincirinin başlamasına saniyeler var. |
| 0:42 | 5 | İlk ve tek soru | Bu tam olarak ne demek? |
| 0:45 | 12 | Yeniden çerçeveleme, üçlü olumsuzlama | Aşağıdaki alıntı |
| 0:50 | 11 | Büyük sayı + kimlik benzetmesi | Sen 30 trilyon hücrelik bir toplumsun. |
| 0:56 | 18 | Tez | Ölüm, geri dönüşü olmayan olayların dizisi. |
| 1:04 | 16 | Yolculuk daveti ("biz") | Birlikte ölelim ve vücuduna ne olduğunu izleyelim. |
| 1:10 | 7 | Başlık sorusu, sesli | Ölmek aslında ne demek? |

Yeniden çerçeveleme cümlesi, kanalın en tipik kalıbı:

> "Death is not a switch, not a single moment, no sudden transition." (Kurzgesagt, *Dying Is Complicated*, 0:45)
> Türkçesi: Ölüm bir düğme değil, tek bir an değil, ani bir geçiş değil.

### k02: kanser hikâyesi (0:00–1:58)

Kanalın kurucusu kendi hikâyesini birinci tekil şahısla anlatıyor. Kanca aslında tek bir anı.

| Saat | Kelime | Ne yapıyor | İçerik (özet) |
|---|---|---|---|
| 0:00 | 6 | Beklenti kırma | Bu üzücü bir hikâye değil. |
| 0:03 | 21 | İddia | Kemoterapi hayatımın en ilginç deneyimlerindendi. En canlı anım komik. |
| 0:10 | 23 | Ciddiyet + ilk sayılar | 2018, evre 3B, akciğere yayılmış kanser. |
| 0:18 | 4 | Kısa yumruk, kuru mizah | Dört kelimelik düz bir onay: durum ciddi. |
| 0:20 | 7 | İzleyiciye doğrudan çağrı | Erkekler, bu gece kendinizi kontrol edin. |
| 0:24 | 16 | Anı başlıyor | Doktor yeni dozu hazırlıyor. |
| 0:29–0:37 | 5 + 6 + 3 + 7 | Dört parça cümle, art arda | İlacın tanımı: zehirli, en kötülerinden, kontrollü şiddet, hikâyenin hem kötüsü hem kahramanı. |
| 0:40–0:46 | 15 + 21 | Sahne ayrıntısı | Buzdolabından çıkan yeşil torba. Kalbe giden tüp. |
| 0:54 | 2 + 16 | Dönüş ("Ama sonra…") | Tek bir damla dışarı kaçıyor. |
| 1:03–1:10 | 20 + 5 | Tepki ve rahatlama | Doktor panikle ellerine bakıyor. Iskalamış. |
| 1:13–1:28 | 7 + 14 + 27 + 4 | Çelişki, şakanın özü | Doktor bir damladan korkuyor. Bana bütün torba, doğrudan kalbime. Yarın yine. |
| 1:30 | 4 | Kısa yumruk | Dört kelimelik alaycı bir kabulleniş. |
| 1:33 | 11 | Tek soru | Bu şeyin ilaç olması ne kadar saçma? |
| 1:39 | 27 | Yolculuk sözü + üçlü | Az kalsın çöpe atılan bir kimyasalın hikâyesi: fazla acımasız, fazla zehirli, fazla tehlikeli. |
| 1:49–1:54 | 12 + 8 | Bedel ve ödül | Beni yumrukladı. Sonra hayatımı ve milyonlarcasını kurtardı. |
| 1:58 | 6 | İlk bölüm başlığı, sesli | İlacın adı ve çelişkili bir sıfat çifti: çok zehirli, ama mucize. |

### k03: yapay zekâ çöpü (0:00–1:13)

| Saat | Kelime | Ne yapıyor | İçerik (özet) |
|---|---|---|---|
| 0:01 | 8 | Uyarı, "sen" | Uyan, yapay zekâ beynini çürütüyor. |
| 0:05 | 25 | "Bu boş bir kanca değil" + tanım + üçlü | Gerçek bir adı var: bilişsel körelme. |
| 0:15 | 17 | Bedeli büyütme | Sadece sana değil, bütün topluma zarar. |
| 0:22 | 25 | Mekanizma | Düşünmeyi araçlara bırakınca merak bitiyor. |
| 0:29 | 18 | Üçlü sonuç | Yaratıcılık azalıyor, insanı insan yapan şey gidiyor. |
| 0:37 | 15 | Kanıt | Yapay zekâ yazıları insan yazılarına yaklaşıyor. |
| 0:43 | 12 | İlk sayı | Yüzlerce kanal, 40 milyar izlenme. |
| 0:49 | 8 | Sayıyı kendine çevirme | Kanalın 13 yılının 10 katı. |
| 0:52 | 22 | "Daha da kötüsü" | Artık ölçülemiyor bile. |
| 1:01 | 25 | Kişisel bedel | İnsan üreticiler zorlanıyor. |
| 1:11 | 6 | Dönüş | Ama bu bizi durdurmayacak. Ardından tanıtım. |

### k04: ilk uygarlık (0:00–1:20, ardından ön kabul)

| Saat | Kelime | Ne yapıyor | İçerik (özet) |
|---|---|---|---|
| 0:00 | 10 | Meydan okuma, "sen" | Tarihi bildiğini sanıyorsun. Bilmiyorsun. |
| 0:05 | 10 | İddia | Bildiğimiz, hikâyenin küçük bir parçası. |
| 0:08 | 11 | Ana benzetme | Gerisi karanlık madde gibi görünmez. |
| 0:12 | 10 | Benzetmeyi açma | Kendisini değil, etkisini görüyoruz. |
| 0:16 | 9 | İkinci benzetme, görüntü | Ağaçları sallayan rüzgâr gibi. |
| 0:21 | 27 | Bedel | En önemli bölümün neredeyse bütün izi silindi. |
| 0:30 | 18 | Dönemin tanımı, üç fiil | Toprağı ekmek, yerleşmek, uygarlık kurmak. |
| 0:39–0:44 | 12 + 12 | İki "yok" cümlesi | Yazı yok, tanık yok. Adlarını, dünyalarının sesini ve tadını bilmiyoruz. |
| 0:49 | 8 | Kısa üçlü | Geriye taş, kemik ve kil kaldı. |
| 0:54 | 33 | Dönüş ("Ama son zamanlarda…") + dörtlü liste | Yeni yöntemlerle silik bir resim oluşuyor. |
| 1:09 | 27 | Yolculuk daveti ("biz") | Bulgular, tahmin ve hayal gücüyle oraya gidelim. |
| 1:20–2:45 | 222 | Ön kabul | Takvime 10.000 yıl ekle: 12.026 yılındasın. |
| 2:46 | 24 | Köprü | Sahne kuruldu, dalalım. |
| 2:56 | 6 | İlk bölüm başlığı, sesli | İnsanlık tarihinin sıfır yılı. |

### Dört kancanın ortak iskeleti

1. **Sahne ya da iddia.** İlk cümle 6–12 kelime (6, 8, 10, 12). Selam yok, konu adı yok, kanal adı yok.
2. **Bedel ya da ciddiyet.** İlk 20–40 saniyede "bu neden önemli" söyleniyor.
3. **Olumsuzlama.** Dört kancanın dördünde "X şu değil" cümlesi var (0:45, 0:00, 0:05, 0:39).
4. **Dönüş.** Yönü "Ama" ile başlayan bir cümle çeviriyor (0:37, 0:54, 1:11, 0:54). Üç kancada böyle tek cümle var, k02'de üç.
5. **Davet.** Üç filmde "Hadi / gel / sana anlatayım" anlamında bir cümle var. Kancanın %84–88'inde başlıyor (k01 52. saniye, k02 1:39, k04 1:09).
6. **Sesli başlık.** Önceki cümleden sonra 1,4–1,8 saniye boşluk, sonra anlatıcı başlığı okuyor.

## Sayılarla kanca

| | k01 | k02 | k03 | k04 |
|---|---|---|---|---|
| Kanca süresi | 58,2 sn | 117,8 sn | 73,3 sn | 80,2 sn |
| Kelime | 126 | 291 | 181 | 187 |
| Saniyede kelime, genel | 2,16 | 2,47 | 2,47 | 2,33 |
| Saniyede kelime, konuşurken | 2,83 | 2,92 | 2,77 | 2,78 |
| Cümle | 10 | 25 | 11 | 12 |
| Cümle başına kelime (ortalama / ortanca) | 12,6 / 12 | 11,6 / 8 | 16,5 / 17 | 15,6 / 11,5 |
| 5 kelime ve altı cümle payı | %10 | %28 | %0 | %0 |
| you / your payı | %7,9 | %0,7 | %1,1 | %1,6 |
| I / my payı | %0 | %6,5 | %0 | %0 |
| we / our payı | %0,8 | %0,3 | %5,0 | %6,4 |
| Söylenen sayı | 2 | 4 | 4 | 0 |
| İlk sayı | 0:22 (animasyonun 10. saniyesi) | 0:10 | 0:44 | kancada yok, 1:27 |
| Soru | 1 | 1 | 0 | 0 |
| İlk soru | 0:42 (animasyonun 30. saniyesi) | 1:33 | yok | kancada yok, 3:37 |
| Sessizlik | 13,8 sn (%24) | 18,1 sn (%15) | 7,9 sn (%11) | 13,1 sn (%16) |
| 0,6 sn'den uzun boşluk | 34 | 66 | 38 | 42 |
| En uzun boşluk | 1,7 sn | 1,4 sn | 1,5 sn | 1,8 sn |
| Tez cümlesi | 0:45–0:56 | 1:39 | 0:05 | 0:05–0:08 |
| Sesli başlık | 1:10 | 1:58 | yok | 2:56 |

**Ne anlatıyor:**
- **Kancalar uzun.** En kısası 58 saniye, en uzunu 118. Kanal 40 saniyelik kanca yazmıyor.
- **Kanca filmden yavaş.** Genel hız 2,2–2,5 kelime/sn, filmde 2,5. Fark sessizlikten geliyor: k01'in kancasının dörtte biri sözsüz.
- **Soru az.** Kanca başına en çok bir soru. İki kancada hiç yok.
- **Sayı az ama erken.** Kanca başına 0–4 sayı. İki filmde ilk sayı yaklaşık 10. saniyede.
- **Hitap konuya göre değişiyor.** Beden filmi "sen", anı filmi "ben", tarih filmi "biz".

## Sayılarla filmin tamamı

Reklam, sponsor ve mağaza bölümleri çıkarıldı.

| | k01 | k02 | k04 |
|---|---|---|---|
| Süre | 670 sn | 733 sn | 941 sn |
| Kelime | 1.700 | 1.855 | 2.372 |
| Saniyede kelime, genel | 2,54 | 2,53 | 2,52 |
| Saniyede kelime, konuşurken | 2,97 | 2,99 | 2,97 |
| Cümle | 118 | 136 | 137 |
| Cümle başına kelime (ortalama / ortanca) | 14,4 / 13,5 | 13,6 / 13 | 17,3 / 15 |
| 5 kelime ve altı cümle payı | %12 | %15 | %4 |
| 25 kelime ve üstü cümle payı | %10 | %9 | %20 |
| En uzun cümle | 47 kelime | 35 kelime | 49 kelime |
| you / your payı | %5,6 | %2,0 | %0,4 |
| I / my payı | %0 | %2,4 | %0 |
| we / our payı | %0,2 | %0,3 | %2,3 |
| Söylenen sayı (dakikada) | 14 (1,3) | 20 (1,6) | 29 (1,9) |
| Soru | 8 | 2 | 5 |
| Sessizlik | 97,5 sn (%14,5) | 113,4 sn (%15,5) | 142,7 sn (%15,2) |
| 0,6 sn'den uzun boşluk | 325 | 371 | 448 |
| "But" ile başlayan cümle | 10 | 10 | 6 |
| But / And / So / Or ile başlayan cümle payı | %15 | %18 | %10 |

**Ne anlatıyor:**
- **Hız sabit.** Üç filmde de saniyede 2,52–2,54 kelime, yani dakikada 152 kelime. Konu değişiyor, hız değişmiyor.
- **Her iki saniyede bir nefes.** 0,6 saniyeyi geçen boşluk ortalama 2,0–2,1 saniyede bir geliyor. Sessizlik payı her filmde %15 civarı.
- **Cümleler orta boy.** Ortanca 13–15 kelime. Kısa yumruklar ve 25 kelimeyi geçen açıklama cümleleri bunun iki yanında duruyor.
- **Sayı seyrek.** 32–48 saniyede bir sayı. Sayılar kümeleniyor: k02'de 53 saniyelik tek bir vuruşta 6 sayı var. k01'de 15 vuruşun 7'si, k04'te 17 vuruşun 7'si sayısız.

## Ses ve dil

**Tekrar eden cümle biçimleri**

| Biçim | Ölçüm | Örnek (özet) |
|---|---|---|
| Uzun cümle, ardından kısa yumruk | 15+ kelimelik cümleden sonra 5 kelime ve altı: k01 3, k02 10, k04 4 kez | 26 kelimelik mekanizma cümlesi, sonra üç kelimelik düz bir yargı: bu kötü (k01 4:32, k04 11:51) |
| Tek kelimelik cümle | k01 2 (sponsor köprüsündekiyle 3), k04 1 | Vücudun bakteriler için ne olduğu (k01 9:36), tek kelimelik cevap: belki (k01 5:56), bir isim (k04 15:05) |
| Üçlü liste | Yaklaşık k01 12, k02 3, k04 31 cümlede (desen araması) | Karbonhidrat, yağ, protein. Taş, kemik, kil. |
| Olumsuzlama listesi | Her kancada bir kez | "A değil, B değil, C değil" ya da "fazla A, fazla B, fazla C" |
| Bağlaçla başlayan cümle | Cümlelerin %10–18'i | But, And, So. Dönüşler "But" ile yapılıyor. |
| İki nokta ile açıklama | k01 10, k02 12, k04 7 kez | Önce kurulum, iki noktadan sonra cevap. |
| Art arda parça cümleler | k02 0:29–0:37 (4 parça), k01 12:18–12:22 (3 soru) | Fiilsiz, 3–7 kelimelik parçalar. |

**Benzetme: film başına tek bir aile**
- k01: vücut bir toplum ve şehir. Kancada 30 trilyon hücrelik bir toplum olarak kuruluyor. Sonra ağır sanayi, acil durum jeneratörü (2 kez), banliyöler, ordu, askerler ve düşmüş bir gezegen geliyor: bu aileden 9 söz. Ayrıca "ölüm zinciri" sözü 3 kez dönüyor.
- k02: ilaç hem kötü adam hem kahraman. Yumruk, tekme, mahvetmek fiilleri kancada başlıyor, son cümlelerde geri geliyor. Mekanizma ev eşyalarıyla anlatılıyor: fermuar ve sakız, makarna, pimi çekilmiş el bombası.
- k04: "karanlık madde" 8 kez geçiyor. Kancanın 8. saniyesinde kuruluyor, iki bölüm başlığında ve sondan bir önceki cümlede yine var.

**Mizah**
- **Kuru ve kısa.** Felaketi anlatan cümlenin hemen ardından 2–4 kelimelik düz bir yargı geliyor: bu kötü, neyse, ciddi iş.
- **Tekrar şakası.** k02'de bilim insanının gerekçesi iki kez aynı üç kelimeyle veriliyor (neden olmasın anlamında): 2:14 ve 2:55.
- **Dehşeti gündelik kelimeyle söylemek.** Hücreler panikliyor, kusuyor, bağırıyor. Bakteriler için vücut tek kelimeyle yiyecek.
- **Ünlem az.** Film başına 2–6 ünlem. Şaka ses tonuyla yapılıyor.
- **Kanal kendi adını deyim olarak kullanıyor.** "In a nutshell" (kısaca) k01'de 7:14, k02'de 8:39, k03'te 2:10.

**Dürüstlük cümleleri**
- k04'te 7 kez "bilmiyoruz" türü cümle ve 4 kez "belki" var. k01'de ikişer tane.
- Bilinmeyeni saklamıyorlar. Sahneyi kuruyorlar, nedenini bilmediklerini söylüyorlar, sonra iki üç olasılık sayıyorlar.

**İzleyiciye hitap**
- k01: izleyici ölen kişinin kendisi. Kalp de beyin de izleyicinin. Filmin %5,6'sı you/your.
- k02: kancada ve kapanışta "ben" (%6,5 ve %7,6). Mekanizma bölümünde DNA ve hücreler izleyicinin oluyor. İki yerde doğrudan öğüt var: kontrol ol (0:20), sen de dayanabilirsin (10:21).
- k04: "biz" ve "atalarımız". "Sen" çok az, filmin %0,4'ü: ilk cümlede ve ön kabulde, izleyicinin hangi yılda yaşadığı söylenirken (2:08–2:24).

**Kancadan gövdeye dönüş**
- Sıra: davet cümlesi, 1,4–1,8 sn boşluk, sesli başlık, 1,5–1,8 sn boşluk.
- Gövdenin ilk cümlesi tek bir ilke koyuyor. k01: ölüm aslında oksijensizliktir (33 kelime). k02: ilacın ne olduğu (6 kelime). k04: önce geçmişe bakışı değiştirmek gerek (27 kelime).
- Yani gövde olayla başlamıyor. Önce izleyiciye bir anahtar veriliyor, olaylar sonra.

**Bölüm başlıkları sesli okunuyor**
- Üç filmde 12 başlık var, her biri 2–7 kelime.
- Başlıktan önce 1,4–2,0 sn, sonra 1,3–1,9 sn boşluk.
- Önceki bölümün son cümlesi sıradakini haber veriyor: bir soru (k02 5:09), sıradaki perdenin en ürkütücüsü olduğu (k01 9:02), tarihin düz ilerlemediği (k04 10:50).

**Kapanış**

| | k01 | k02 | k04 |
|---|---|---|---|
| Süre | 29 sn | 101 sn | 45 sn |
| Kelime / cümle | 63 / 7 | 263 / 25 | 117 / 7 |
| Saniyede kelime | 2,15 | 2,60 | 2,62 |
| Sessizlik payı | %25 | %19 | %22 |
| Biçim | 4 kısa soru (3–5 kelime), sonra tek uzun cümle | "Son düşünceler" başlığı, kişisel anı, minnet | İlk yazılı isim, sonra iki cümle |
| Kancaya geri dönüş | Ölüm anını soran sorular, kancadaki "tek bir an değil" tezine bağlanıyor | Kancadaki yumruk burada tekmeye dönüyor; kötü adam ve kahraman üç sıfatlı tek bir tanıma iniyor | Kancada adları bilinmeyen insanlar burada tek bir isimle cevaplanıyor |
| Son cümle | Cevap verilmiyor, soru açık kalıyor | 2 ve 6 kelimelik iki cümle: teşekkür ve bir daha karşılaşmama dileği | O isim bütün unutulanların yerine duruyor |

- Kapanış sessizleşiyor: sessizlik payı %19–25 (mağazadan önceki boşluk dahil), filmin ortalaması %15.
- Üç filmde de son cümleler kancanın kelimelerine dönüyor.
- Filmin içinde "abone ol", "beğen" ya da "yorum yaz" yok.

**Sponsor ve mağaza nasıl ekleniyor**

| Yer | Süre | Köprü |
|---|---|---|
| k01 başı | 12 sn | Canlı çekim. Yeni ürünler duyuruluyor, sonra filmin başladığı söyleniyor. |
| k01 2:30–3:49 | 80 sn | Hikâyenin kendi anı köprü oluyor: son bilinçli düşünce, hayatın iyi kullanılıp kullanılmadığı sorusuna dönüyor. Sponsorun adı 2:44'te geliyor. Çıkış tek cümle: ölmekte olan beyne geri dönülüyor. |
| k01 12:42–13:43 | 61 sn | Konunun uykuyu kaçırabileceği söyleniyor, telafi olarak uyku ürünleri sunuluyor. |
| k02 12:13–13:48 | 96 sn | Film bittikten sonra. Kanalın aslında bir şirket olduğu söyleniyor, oradan iş yazılımına geçiliyor. |
| k02 13:48–14:38 | 50 sn | Takvim. |
| k04 2:38 | 8 sn | Ön kabulün içinde iki cümle, 26 kelime: takvimin bu yüzden yapıldığı söyleniyor, devamı videonun sonuna bırakılıyor. |
| k04 15:41–17:16 | 94 sn | "Bu yüzden" anlamında bir bağlaçla başlıyor ve filmin son cümlesine bağlanıyor. |

- Filmin son kelimesinin başı ile mağaza bölümünün ilk kelimesi arasında 3,6–4,4 sn var. Bu sürede müzik çalıyor.
- Köprü her seferinde konudan kuruluyor. Ürün, filmin duygusunun devamı gibi sunuluyor.
- k04'te ön kabulün kendisi (takvimi 10.000 yıl kaydırmak) satılan ürünün fikri. 95 saniyelik bu bölüm hem içerik hem tanıtım.
- Üç filmin son kartında anlatıcı kendi sesiyle dalga geçen 34–37 kelimelik bir not okuyor (müziği sessiz dinleme seçeneği). Bu not yalnızca otomatik altyazıda var.

## Gövde yapısı

"Vuruş" dediğim şey tek bir fikri taşıyan parça. Sınırları metni okuyarak ben koydum; süre ve sayılar ölçüm.

### k01: üç perde ve bir paradoks

| Başlangıç | Süre | Kelime | Sayı | Vuruş |
|---|---|---|---|---|
| 0:12 | 58 sn | 126 | 2 | Kanca: son kalp atışı |
| 1:10 | 3 sn | 7 | 0 | Başlık sorusu |
| 1:14 | 53 sn | 136 | 2 | İlke: ölüm oksijensizliktir. Akciğer, kalp, beyin üçlüsü. |
| 2:07 | 23 sn | 59 | 2 | İlk ölen beyin. 30 saniyede bağlantı kopuyor. |
| 2:30 | 80 sn | 222 | 3 | Sponsor arası |
| 3:49 | 109 sn | 275 | 1 | Nöron nasıl ölür: zar, iyonlar, kalsiyum |
| 5:38 | 15 sn | 35 | 0 | Zincirleme çöküş: beyinde yavaş bir dalga |
| 5:53 | 63 sn | 163 | 1 | Bir şey hissediyor musun? 20 dakikada beyin kaybı, yasal ölüm, organ bağışı |
| 6:55 | 51 sn | 137 | 0 | 2. perde: organlar acil durum moduna geçiyor |
| 7:47 | 40 sn | 105 | 0 | Hücreler kendini sindiriyor |
| 8:27 | 35 sn | 96 | 0 | Ölüm katılığı, son kalp kasılması |
| 9:02 | 48 sn | 112 | 3 | 3. perde: bağırsak bakterileri dışarı çıkıyor |
| 9:50 | 52 sn | 136 | 1 | Bağışıklık hücrelerinin son direnişi, 24 saat |
| 10:42 | 13 sn | 36 | 0 | Bakteriler de kaybediyor |
| 10:56 | 77 sn | 214 | 2 | Ölüm paradoksu: günlerce, haftalarca yaşayan hücreler |
| 12:13 | 29 sn | 63 | 0 | Kapanış: ne zaman öldün? |

Sıra zamana göre: saniyeler, 20 dakika, bir saat, 24 saat, günler, haftalar. Her perde bir öncekinden uzun bir zaman dilimini anlatıyor.

### k02: keşif, mekanizma, kişisel son

| Başlangıç | Süre | Kelime | Sayı | Vuruş |
|---|---|---|---|---|
| 0:00 | 24 sn | 61 | 2 | Kanca: beklenti kırma ve teşhis |
| 0:24 | 69 sn | 172 | 1 | Kanca: tek damla anısı |
| 1:33 | 25 sn | 58 | 1 | Kanca: soru ve söz |
| 1:58 | 45 sn | 96 | 2 | Bölüm 1: 1960'larda tesadüfi keşif |
| 2:42 | 78 sn | 202 | 1 | Fareler, sonra insan deneyleri. Sonuç felaket. |
| 4:01 | 53 sn | 123 | 6 | Dönüm noktası: 11 hastadan 3'ü tamamen iyileşiyor |
| 4:54 | 23 sn | 56 | 1 | Bugün: %95 sağkalım. Köprü sorusu. |
| 5:17 | 57 sn | 157 | 2 | Bölüm 2: ilaç vücuda giriyor, %90'ı kanda bekliyor |
| 6:14 | 88 sn | 212 | 1 | Hücrenin içi: DNA fermuarı ve sakız |
| 7:41 | 48 sn | 132 | 1 | Hızlı bölünen hücreler ve yan etkiler |
| 8:29 | 76 sn | 190 | 0 | Kanser hücresi neden dayanamıyor |
| 9:45 | 47 sn | 133 | 1 | Anlatıcının sonucu ve izleyiciye söz |
| 10:32 | 101 sn | 263 | 1 | Son düşünceler |

Bölüm süreleri: 199 sn, 315 sn, 101 sn. Kişisel hikâye kancada ve sonda duruyor, ortadaki 8,5 dakika bilim.

### k04: ön kabul, beş bölüm, tek isim

| Başlangıç | Süre | Kelime | Sayı | Vuruş |
|---|---|---|---|---|
| 0:00 | 54 sn | 127 | 0 | Kanca: bildiğini sanıyorsun |
| 0:54 | 26 sn | 60 | 0 | Kanca: yeni yöntemler ve davet |
| 1:20 | 85 sn | 222 | 6 | Ön kabul: takvime 10.000 yıl ekle |
| 2:46 | 10 sn | 24 | 0 | Köprü: sahne kuruldu |
| 2:56 | 114 sn | 292 | 4 | Bölüm 1: Karahan Tepe, sıfır yılının ilk günü |
| 4:50 | 43 sn | 113 | 0 | Tarımın kökleri |
| 5:33 | 35 sn | 92 | 0 | Taş Tepeler yayılıyor, Göbekli Tepe |
| 6:08 | 61 sn | 142 | 4 | Bölüm 2: obsidyen ve ticaret ağları |
| 7:09 | 96 sn | 250 | 2 | Çatalhöyük: evler, yemek, evin altındaki ölüler |
| 8:45 | 43 sn | 104 | 1 | Bölüm 3: çiftçiler yayılıyor |
| 9:28 | 86 sn | 217 | 1 | Şiddet ve kayıp hikâyeler |
| 10:54 | 57 sn | 144 | 2 | Bölüm 4: buz barajı çöküyor |
| 11:50 | 41 sn | 100 | 1 | Kuraklık, uyum, göç |
| 12:32 | 60 sn | 159 | 1 | Nil ve Mezopotamya |
| 13:32 | 60 sn | 153 | 7 | Bölüm 5: dev yerleşimler, Uruk |
| 14:32 | 25 sn | 56 | 0 | Yöneticiler, sayım, yazı |
| 14:57 | 45 sn | 117 | 0 | Kapanış: ilk isim ve unutulanlar |

Bölüm süreleri: 192, 157, 129, 158, 130 sn. Her bölüm bir tarihle açılıyor ve film şimdiki zamanla anlatılıyor.

### Yeni fikir ne sıklıkta geliyor

| | k01 | k02 | k04 |
|---|---|---|---|
| Vuruş sayısı | 15 | 13 | 17 |
| Vuruş süresi (ortalama / ortanca) | 45 / 48 sn | 56 / 53 sn | 55 / 54 sn |
| En kısa / en uzun vuruş | 3 / 109 sn | 23 / 101 sn | 10 / 114 sn |
| Sesli bölüm başlığı | 4 | 3 | 5 |
| Bölüm süresi | 1,3–4,4 dk | 1,7–5,3 dk | 2,1–3,2 dk |
| Dakikada cümle | 10,6 | 11,1 | 8,7 |
| İki sayı arası | 48 sn | 37 sn | 32 sn |

- **Yaklaşık 50 saniyede bir yeni fikir.** 2–5 dakikada bir sesli başlık.
- **Bir vuruşta ortalama 8–10 cümle var.** Her cümle bir adım atıyor: sebep, sonuç, sonra işlerin daha da kötüleşmesi.
- **Sayı fikir değil, vurgu.** 45 vuruşun 15'inde hiç sayı yok.

## Reçete: bu sesle 40 saniyelik kanca

Kanalın kendi kancaları 58–118 saniye. Aşağıdaki şablon en kısa kancanın (k01, 58 sn) oranlarını 40 saniyeye sıkıştırıyor. Köşeli parantezleri doldurun.

| # | Saniye | Vuruş | Doldurulacak kalıp | İngilizce kelime | Türkçe kelime |
|---|---|---|---|---|---|
| 1 | 0–6 | Soğuk açılış görüntüsü | [Senin bir parçan] [son kez / ilk kez] [tek bir şey yapıyor]. Sonra [hiçbir şey]. Ardından 1–1,5 sn boşluk. | 10–12 | 7–9 |
| 2 | 6–10 | İlk sayı | [Ölçülebilir bir şey] [gündelik birimle bir değerden] [sıfıra / iki katına] gidiyor. | 9–10 | 6–7 |
| 3 | 10–16 | Gerilimi uzat, sonra tehdit | Bir an [hiçbir şey değişmiyor]: [iki bedensel ayrıntı]. Ama [süre] sonra [süreç] başlayacak. | 14–16 | 10–12 |
| 4 | 16–18 | Tek soru | Bu tam olarak ne demek? | 4–5 | 3–4 |
| 5 | 18–23 | Yeniden çerçeveleme | [Konu] bir [A] değil, bir [B] değil, [C] de değil. | 11–13 | 8–9 |
| 6 | 23–28 | Büyük sayı + kimlik benzetmesi | Sen aslında [büyük sayı] [parçadan] oluşan bir [toplum / şehir / makine]sin. | 10–12 | 7–9 |
| 7 | 28–34 | Tez | [Konu], [benzetmenin diliyle] [uzun bir süreç]tir. | 14–18 | 10–13 |
| 8 | 34–40 | Yolculuk daveti | Gel, birlikte [fiil] ve [ne olacağını] izleyelim. 1,5 sn boşluk, sonra başlık sorusu. | 12–16 | 9–11 |

Toplam 84–102 İngilizce kelime. Türkçe için 60–74 kelime öneriyorum; bu oran bu dört filmden ölçülmedi, önceki stilde 40 saniyeye 58 Türkçe kelime sığmıştı.

**Şablonun arkasındaki kurallar**
1. **İlk cümle 6–12 kelime, şimdiki zaman, izleyiciye dönük.** Selam ve konu tanıtımı yok.
2. **İlk sayı ilk 10 saniyede, gündelik bir birimle.** Kancada en çok 2–4 sayı.
3. **En çok bir soru, 5–11 kelime.** Sahneden sonra, tezden önce.
4. **Bir olumsuzlama listesi.** İzleyicinin kafasındaki resmi üç kelimeyle silin, sonra yenisini koyun.
5. **Tek bir benzetme ailesi.** Kancada kurun, filmin sonuna kadar aynı aileden kelime seçin.
6. **Bir "Ama" dönüşü.** Kancada "Ama" ile başlayan tek cümle olsun.
7. **Kancayı davetle bitirin.** "Biz" diliyle, kancanın son %15'inde. Sonra 1,5 sn boşluk ve başlık.
8. **Hız:** saniyede 2,2–2,4 İngilizce kelime. Sürenin en az %15'i sözsüz, hedef %20 (40 saniyede 8 sn). Tek boşluk 1,8 saniyeyi geçmesin.
9. **Cümle boyu:** ortanca 11–12 kelime. Bir ya da iki cümle 5 kelimenin altında. 30 kelimeyi geçen cümle yok.
10. **Kancada sponsor, kanal adı, "abone ol" yok.**

## Doğrulanamayanlar

- Kelime saatleri otomatik altyazıdan geliyor ve 0,1 saniyeye yuvarlak. Sessizlik süreleri bu yüzden yaklaşık.
- Vuruş sınırları ve "ne yapıyor" etiketleri benim okumam.
- Dört film küçük bir örnek. k02 kişisel bir hikâye, k03 bir tanıtım; kanalın tipik filmi k01 ve k04'e daha yakın.
- Türkçe kelime bütçesi ölçüm değil, tahmin.
