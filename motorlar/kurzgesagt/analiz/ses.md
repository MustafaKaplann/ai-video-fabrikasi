# Kurzgesagt: sesin ölçümü

Dört filmin **yalnızca ses kanalı** ölçüldü (48 kHz, stereo). Her filmde kanca ve filmin kendisi ayrı tutuldu.
Tablolar ölçüm dosyalarından otomatik üretildi. Veri: `veri/ses_k01.json` … `veri/ses_k04.json` (kancaların saniye saniye eğrisi, olay listesi ve boşluk listesi dahil).

| Kod | Video | Kanca (sn) | Film (sn) |
|---|---|---|---|
| k01 | Dying Is Complicated | 12,06 – 70,4 | 70,4 – 762 |
| k02 | How I Survived Late-Stage Cancer (A Fun Story) | 0 – 98 | 98 – 725 |
| k03 | You Will Only Like Half of This Video | 0 – 73 | yok (gerisi takvim tanıtımı) |
| k04 | We Finally Know More About Humanity's First Civilization | 0 – 80 | 80 – 941 |

- k01'in ilk 12 saniyesi canlı çekim mağaza duyurusu; ölçüme girmedi.
- k01'in film penceresinde bir sponsor arası var (script analizine göre 2:30–3:49). Ayrı ölçülmedi.
- k02'de script analizi kancayı 118. saniyeye kadar sayıyor. Ses ölçümünde kanca 98. saniyede kesildi.
- Bütün saatler videonun kendi saati.

## Kısaca

1. **Her şey −15 LUFS'te.** Dört kanca −14,8 ile −16,2 LUFS arasında, ses aralığı 1,6–2,9 LU, gerçek tepe −2,3 ile −3,1 dBTP arasında.
2. **Zemin sesin 11–12 dB altında.** Anlatıcı konuşurken düzey −14 ile −16 LUFS; ses susunca kalan müzik ve efekt −25 ile −27 LUFS. Filmlerin tamamında fark 10–14 dB. Ağırlıksız ölçüde (RMS) fark 8–9 dB.
3. **Müzik sesin altında kısılmıyor.** Ses susunca zemin yükselmiyor. Üç ayrı tahminde fark çoğunlukla 0–2 dB, en çok 4 dB.
4. **Anlatıcı neredeyse hiç susmuyor.** Kancanın %70–84'ü konuşma. 0,6 saniyeden uzun boşluklar sürenin %4–22'si; ortanca boşluk 0,7–0,9 saniye, kancadaki en uzun boşluk 1,2 saniye.
5. **Zemin alçak frekansta.** Kanca boşluklarındaki gücün %79–85'i 250 Hz'in altında, 4 kHz'in üstü %0,5'ten az. Spektrum merkezi 190–250 Hz.
6. **Tempo sabit ama her yerde yok.** k02 ve k03 kancalarında baştan sona nabız var (130 ve 101 ya da 135 vuruş/dk). k01 ve k04 kancaları serbest başlıyor, nabız sonradan geliyor. Filmlerde 12 saniyelik pencerelerin %46–87'sinde nabız var.
7. **Ton minör.** k01 G minör, k03 D# minör, k04 E minör. k02 kancası B majör ile E minör arasında kararsız.
8. **Başlık anında vuruş yok.** Karışımın düzeyi kancadan önce ve sonra aynı (fark −0,2 ile +0,9 dB). Olan şey: 0,7–1,2 saniyelik bir boşluk, zeminin tek başına duyulması ve iki saniye içinde alçak frekansta bir kabarma.

## Nasıl ölçüldü

- **Konuşma ve boşluk:** anlatıcı tam ortada. 300–4000 Hz bandında orta kanal (sol + sağ), o konuşurken yan kanalın (sol − sağ) 20–60 dB üstüne çıkıyor. 10 milisaniyelik adımlarla bu fark ve düzey ölçüldü; yakınında otomatik altyazı kelimesi olmayan yerler konuşma sayılmadı. "s, f, ş" sesleri için 4–10 kHz bandına da bakıldı.
  - 0,25 saniyeden kısa susmalar konuşmanın parçası.
  - 0,25–0,6 saniye: **kısa duraklama** (cümle içi nefes).
  - 0,6 saniyeden uzun: **boşluk**. Düzey ölçülürken boşluğun başından 0,10, sonundan 0,05 saniye kırpıldı.
- **Düzey:** ITU-R BS.1770 (LUFS). Bütünleşik düzey, ses aralığı ve gerçek tepe ffmpeg'in `ebur128` filtresinden; konuşma ve boşluk düzeyleri aynı ağırlıkla, kapısız.
- **Olay:** spektrumdaki ani artış (spektral akı), yerel ortancanın üstüne eğrinin kendi oynaklığının en az 4 katı kadar çıkıyorsa bir olay. Üç bantta ayrı arandı: 40–200, 200–2000, 2000–16000 Hz. Müzik notası ile efekt aynı kanalda olduğu için ikisi birlikte sayıldı. Eşik 3 ve 6 için de sayı verildi; eşik değişince sayı değişiyor, sıralama değişmiyor.
- **Nabız:** anlatıcının ulaşmadığı dört akış (orta kanalın 22–64 Hz bandı ve yan kanalın üç bandı) üzerinde otokorelasyon. Puan, 80–160 vuruş/dk aralığındaki en iyi vuruş süresinin 1, 2, 3 ve 4 katındaki otokorelasyonun ortalaması (0–1). Eşik: aynı pencerelerin 0,25 saniyelik parçaları rastgele dizilince çıkan puanların %99'u.
- **Ton:** spektrum tepelerinden 12 perde sınıfının histogramı; Krumhansl–Kessler majör ve minör profilleriyle korelasyon.

Yöntem, cevabı bilinen yapay bir karışımda sınandı. Karışım aynı codec'ten (AAC 128 kb/sn) geçirildi.

| Ölçü | Doğrusu | Ölçülen |
|---|---|---|
| Tempo (vuruş/dk) | 104 | 103,9 |
| Ton | E minör | E minör (r 0,85) |
| Anlatıcının perdesi (Hz) | 115 | 116 |
| Zemin sesin kaç dB altında (ağırlıksız) | 12,3 | 12,4 |
| Kısma (karışımda yok), üç tahmin (dB) | 0 | −0,2 / −0,2 / +0,2 |
| Boşlukta olay, saniyede | 3,3 | 3,8 |
| 3 ms'lik atağın yükselişi (ms) | 3 | 10 |

Son satır bir sınırı gösteriyor: yükseliş süresinde 10 milisaniyenin altı ölçülemiyor.

## Ses düzeyi

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Bütünleşik düzey (LUFS) | −14,8 | −16,2 | −15,2 | −15,0 | −15,0 | −15,8 | −14,9 |  |
| Ses aralığı, LRA (LU) | 2,7 | 2,9 | 1,6 | 2,4 | 2,5 | 2,5 | 2,5 | küçük = hep aynı düzey |
| Gerçek tepe (dBTP) | −3,0 | −3,1 | −2,8 | −2,3 | −2,6 | −3,0 | −2,3 |  |
| Kısa süreli düzey, 3 sn: en az / ortanca / en çok | −19,2 / −15,3 / −13,5 | −20,0 / −16,6 / −14,3 | −17,2 / −15,4 / −14,1 | −18,0 / −15,3 / −13,1 | −30,0 / −15,1 / −12,8 | −19,9 / −16,2 / −13,9 | −32,9 / −15,1 / −12,4 | LUFS |
| Anlık düzey, 0,4 sn: en az / ortanca / en çok | −39,4 / −15,1 / −11,3 | −31,4 / −16,6 / −12,0 | −36,4 / −15,3 / −11,6 | −43,3 / −15,3 / −11,0 | −75,1 / −15,1 / −11,1 | −46,5 / −16,2 / −11,2 | −36,4 / −15,0 / −9,8 | LUFS |

- **Dört kanca −15 ± 1 LUFS.** Filmlerin tamamı da aynı: −14,9 ile −15,8.
- **Düzey neredeyse hiç oynamıyor.** Ses aralığı 1,6–2,9 LU. Kancalarda 3 saniyelik düzey −20 ile −13 LUFS arasında kalıyor.
- **Tepe −1'e dayanmıyor:** −2,3 ile −3,1 dBTP. Ölçülen dosya YouTube'un yeniden kodladığı ses; özgün dosyanın tepesi biraz farklı olabilir.
- **Gerçek sessizlik çok seyrek.** Kancalarda anlık düzeyin en düşüğü −31 ile −43 LUFS. k01'in filminde tek bir yerde −75 LUFS'e iniyor.

## Ses ve zemin

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Konuşma sürerken (LUFS) | −13,9 | −15,8 | −14,7 | −14,2 | −14,3 | −15,3 | −14,2 | ses + altındaki zemin |
| Boşlukta, ses 0,6 sn'den uzun susunca (LUFS) | −25,4 | −27,3 | −26,6 | −25,2 | −25,0 | −28,8 | −23,9 | yalnızca müzik + efekt |
| **Fark: zemin sesin kaç dB altında** | **11,5** | **11,5** | **12,0** | **11,0** | **10,7** | **13,5** | **9,7** | K-ağırlıklı (LUFS) |
| Aynı fark, ağırlıksız (dB RMS) | 9,0 | 8,5 | 8,3 | 8,9 | 8,5 | 11,8 | 7,8 | K-ağırlığı zeminin alçaklarını az sayar |
| Kısa duraklamada, 0,25–0,6 sn (LUFS) | −24,0 | −28,6 | −25,8 | −25,6 | −24,6 | −29,6 | −23,9 | nefes sesleri dahil |
| Boşluk − kısa duraklama (dB) | −1,4 | 1,3 | −0,9 | 0,4 | −0,4 | 0,8 | 0,0 | ses susunca zemin ne kadar yükseliyor |
| 22–64 Hz bandı: boşluk − konuşma (dB) | −0,3 | 4,3 | 4,1 | 1,0 | 0,6 | 1,7 | −0,5 | anlatıcının en az ulaştığı bant |
| Yan kanal: boşluk − konuşma (dB) | −1,6 | 1,4 | 3,9 | 0,5 | −0,4 | 3,2 | 1,1 | anlatıcı yan kanalda yok |
| 300–4000 Hz bandında fark (dB) | 13,1 | 15,4 | 14,1 | 12,3 | 13,8 | 16,2 | 11,1 | sesin kendi bandında zemin daha da geride |
| Konuşmanın payı (%) | 70,2 | 83,1 | 83,6 | 77,3 | 79,9 | 79,9 | 80,1 |  |
| Boşlukların payı (%) | 22,3 | 9,0 | 3,8 | 12,1 | 9,9 | 11,2 | 10,3 | 0,6 sn'den uzun susmalar |
| Boşluk sayısı, dakikada | 14,4 | 6,7 | 3,3 | 9,8 | 7,0 | 7,9 | 7,0 |  |
| Boşluk süresi, ortanca (sn) | 0,91 | 0,78 | 0,68 | 0,67 | 0,76 | 0,83 | 0,82 |  |
| En uzun boşluk (sn) | 1,23 | 1,08 | 0,73 | 1,18 | 2,34 | 1,38 | 3,41 |  |

- **Zemin 11–12 dB altta.** Kancalarda fark 11,0–12,0 dB; filmlerde 9,7–13,5 dB. Ağırlıksız ölçüde (RMS) kancalarda 8,3–9,0 dB: zeminin gücü alçak frekansta ve K-ağırlığı alçakları az sayıyor.
- **Sesin kendi bandında zemin daha geride:** 300–4000 Hz'te 12–15 dB (kancalar). Zeminin gücü bu bandın altında toplandığı için ses rahat duyuluyor.
- **Kısma (ducking) yok ya da çok az.** Üç ayrı tahmin var, üçü de küçük:
  - Boşluk ile kısa duraklama arasındaki fark −1,4 ile +1,3 dB. Kısa duraklamalar nefes sesi içerdiği için bu satır zemini biraz yüksek gösterir.
  - 22–64 Hz bandında fark −0,5 ile +4,3 dB. Bu banda anlatıcıdan "p" ve "b" patlamaları sızıyor: k01 ve k04'te bu harflerle başlayan kelimelerin %25–31'inin yanında bir 22–64 Hz olayı var, öbür kelimelerin %14–17'sinde.
  - Yan kanalda fark −1,6 ile +3,9 dB. Codec, anlatıcı konuşurken yan kanalı bastırdığı için bu sayı gerçek kısmanın üst sınırı.
  - En büyük farklar nabzı güçlü iki kancada (k02, k03): 4 dB'ye kadar.
  - Boşluğun içinde zemin yavaşça yükseliyor: ses bittikten 0,2 saniye sonraki düzey ile 0,8 saniye sonraki düzey arasında filmlerde 0,7–1,9 dB var (k01 −25,9 → −24,0; k02 −29,0 → −27,6; k04 −23,9 → −23,2 LUFS). 0,8. saniyeye yalnızca uzun boşluklar ulaşıyor (10–12 boşluk).
- **Boşluklar kısa ve sık.** Dakikada 3–14 boşluk, her biri ortanca 0,7–0,9 saniye. Müziğin tek başına kaldığı süre bir seferde en çok 1,2 saniye (kancalar), filmlerde en çok 3,4 saniye.

## Spektrum

Boşluklarda (müzik + efekt). Oktav bantları, o bölümün toplam gücüne göre dB:

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| 31,5 Hz | −7,7 | −4,6 | −9,1 | −7,8 | −8,1 | −9,5 | −8,8 |  |
| 63 Hz | −3,8 | −8,4 | −2,6 | −5,7 | −3,8 | −5,1 | −4,9 |  |
| 125 Hz | −7,4 | −6,1 | −10,2 | −6,0 | −7,2 | −6,5 | −6,3 |  |
| 250 Hz | −10,0 | −7,8 | −10,8 | −8,3 | −9,3 | −7,6 | −8,9 |  |
| 500 Hz | −11,7 | −11,9 | −9,5 | −9,4 | −11,8 | −9,8 | −9,8 |  |
| 1 kHz | −13,5 | −15,7 | −16,5 | −17,0 | −15,3 | −13,0 | −13,5 |  |
| 2 kHz | −18,7 | −24,6 | −19,6 | −14,8 | −20,1 | −18,9 | −17,3 |  |
| 4 kHz | −22,7 | −27,1 | −24,9 | −25,9 | −23,9 | −23,0 | −20,7 |  |
| 8 kHz | −25,5 | −29,2 | −26,3 | −28,5 | −24,4 | −25,8 | −25,6 |  |
| 16 kHz | −31,4 | −30,5 | −37,8 | −36,5 | −29,4 | −29,3 | −31,2 |  |
| Spektrum merkezi (Hz) | 237 | 187 | 192 | 246 | 227 | 274 | 282 | güç ağırlıklı ortalama frekans |

Anlatıcı konuşurken (ses + zemin):

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| 31,5 Hz | −13,5 | −18,9 | −21,8 | −17,6 | −16,3 | −24,6 | −15,3 |  |
| 63 Hz | −11,5 | −16,0 | −15,2 | −12,4 | −11,6 | −16,2 | −12,2 |  |
| 125 Hz | −6,9 | −7,4 | −8,0 | −7,1 | −7,3 | −7,9 | −7,9 |  |
| 250 Hz | −6,3 | −5,6 | −5,3 | −5,1 | −5,8 | −5,2 | −5,5 |  |
| 500 Hz | −7,2 | −5,6 | −5,9 | −7,0 | −6,4 | −5,2 | −6,5 |  |
| 1 kHz | −10,7 | −10,4 | −9,7 | −11,8 | −10,4 | −10,3 | −10,4 |  |
| 2 kHz | −13,2 | −12,9 | −12,3 | −13,2 | −12,9 | −13,1 | −13,0 |  |
| 4 kHz | −12,1 | −14,1 | −14,0 | −13,2 | −13,8 | −14,9 | −13,7 |  |
| 8 kHz | −12,9 | −14,1 | −14,4 | −12,9 | −14,2 | −14,7 | −12,4 |  |
| 16 kHz | −20,5 | −24,1 | −22,3 | −21,3 | −21,9 | −24,6 | −22,5 |  |
| Spektrum merkezi (Hz) | 1127 | 919 | 960 | 1048 | 942 | 856 | 1075 |  |

Boşluklarda gücün bantlara dağılımı:

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Sub (20–60 Hz), % | 46,7 | 44,3 | 50,0 | 35,5 | 38,9 | 29,9 | 29,3 |  |
| Bas (60–250 Hz), % | 34,0 | 40,9 | 33,2 | 43,5 | 44,7 | 46,0 | 46,9 |  |
| Orta (250–4000 Hz), % | 18,8 | 14,6 | 16,4 | 20,6 | 15,7 | 23,6 | 23,2 |  |
| Tiz (4000–10000 Hz), % | 0,36 | 0,17 | 0,33 | 0,29 | 0,49 | 0,45 | 0,52 |  |
| Hava (10000–20000 Hz), % | 0,10 | 0,11 | 0,04 | 0,04 | 0,20 | 0,18 | 0,11 |  |

- **En güçlü oktav 63 Hz** (k02 kancasında 31,5 Hz). Kancalarda gücün %79–85'i, filmlerde %76–84'ü 250 Hz'in altında.
- **Eğim:** 63 Hz'ten 1 kHz'e oktav başına yaklaşık 2–3,5 dB, 1 kHz'ten 8 kHz'e oktav başına 3–4,5 dB iniyor.
- **Tizler çok az:** 4 kHz üstü gücün %0,3–0,7'si. Zeminde parlak bir katman yok; tizde duyulanlar kısa olaylar (aşağıda "Efektler").
- **Konuşma:** en güçlü bantlar 250 ve 500 Hz; 2–8 kHz arası düz (−12 ile −15 dB). Spektrum merkezi 860–1130 Hz, zemininkinin dört katı.
- **16 kHz satırı güvenilmez.** Kaynak AAC 128 kb/sn: 20 kHz bandı en güçlü bandın 92–95 dB altında, yani codec üstünü kesmiş.

## Müzik

### Nabız ve tempo

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Bütün kancada tempo (tarak puanı) | 129,7 (0,06) | 129,7 (0,28) | 134,8 (0,36) | 92,8 (0,13) | – | – | – | vuruş/dk; puan 0–1, rastgele dizilişte 0,03–0,04 |
| Nabız olan pencere (%) | 38 | 93 | 100 | 33 | 46 | 87 | 67 | 12 sn'lik pencereler, rastgele eşiğin üstü |
| Güçlü nabız (%) | 0 | 80 | 100 | 25 | 30 | 79 | 45 | tarak puanı 0,2'nin üstü |
| Tarak puanı, ortanca | 0,11 | 0,32 | 0,39 | 0,08 | 0,12 | 0,38 | 0,18 |  |
| Rastgele eşik (%99) | 0,12 | 0,12 | 0,11 | 0,10 | 0,12 | 0,13 | 0,11 |  |
| Tempo kümeleri: vuruş/dk (pencere payı) | 130 (%38) | 130 (%80), 87 (%13) | 135 (%73), 101 (%27) | 93 (%25), 100 (%8) | 130 (%34), 100 (%4), 97 (%3) | 102 (%36), 116 (%23), 130 (%23) | 104 (%42), 98 (%14), 106 (%4) | en sık üç tempo |

- **k02 ve k03 kancaları baştan sona nabızlı.** k02'de 130 vuruş/dk; 22–64 Hz bandında her vuruşta (0,46 saniyede bir) alçak bir darbe var. k03'te alçak darbe 0,30 saniyede bir geliyor (101 vuruş/dk'nın sekizlikleri).
- **k01 ve k04 kancaları serbest başlıyor.** k01'de puan rastgele eşiğin hemen üstünde (0,13; 36–60. saniyeler, 130 vuruş/dk); güçlü nabız hiç yok. k04'te nabız 54. saniyede giriyor (93 vuruş/dk, puan 0,35).
- **Tempolar 93–135 arasında ve sabit.** Nabız olan bölümlerde komşu pencereler aynı tempoyu veriyor (fark %1,5'in altında).
  - k01 filmi: 130. Yalnızca 148–190. saniyelerde 100 (sponsor arasının içinde).
  - k02 filmi: üç parça. 98–278. saniyeler 130; 314–542. saniyeler 102–103; 542–722. saniyeler 116.
  - k04 filmi: 80–146. saniyeler 98–101; 170–650. saniyeler 104–105; 656–728. saniyeler 97.
- **Belirsizlik:** yöntem vuruşu 80–160 arasında arıyor. Yarı ve çift tempo ile 4:3 oranlı tempo ayırt edilemiyor: k03'teki 135 ile 101, k04'teki 139 ile 104 aynı parçanın iki okunuşu olabilir.

### Ton

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Boşluklarda: en iyi iki anahtar (r) | G min (0,78) · A# maj (0,65) | B maj (0,77) · E min (0,65) | D# min (0,70) · F# maj (0,60) | E min (0,84) · G maj (0,64) | G min (0,72) · C min (0,62) | A min (0,67) · A maj (0,62) | E min (0,79) · G maj (0,74) | r = profil korelasyonu |
| Yan kanalda, tüm süre | G min (0,88) · A# maj (0,74) | B maj (0,75) · E min (0,74) | D# min (0,91) · D# maj (0,67) | E min (0,79) · G maj (0,79) | G min (0,81) · A# maj (0,64) | A maj (0,76) · A min (0,64) | E min (0,87) · G maj (0,83) | anlatıcı yok, codec etkili |
| Akorttan sapma (cent) | 18 | 14 | 18 | 12 | 19 | 13 | 15 | rastgele seste 25 |

Perde sınıflarının payı (boşluklarda, 60–2000 Hz, %):

| Bölüm | C | C# | D | D# | E | F | F# | G | G# | A | A# | B |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| k01 kanca | 11 | 6 | 14 | 11 | 5 | 9 | 4 | 13 | 6 | 7 | 10 | 5 |
| k02 kanca | 8 | 6 | 3 | 11 | 16 | 2 | 8 | 9 | 4 | 3 | 6 | 25 |
| k03 kanca | 13 | 12 | 4 | 21 | 4 | 4 | 20 | 3 | 8 | 3 | 5 | 3 |
| k04 kanca | 12 | 2 | 6 | 2 | 17 | 2 | 4 | 15 | 6 | 10 | 9 | 15 |
| k01 film | 13 | 7 | 12 | 8 | 7 | 6 | 5 | 12 | 6 | 7 | 10 | 7 |
| k02 film | 12 | 8 | 7 | 4 | 11 | 4 | 9 | 8 | 8 | 14 | 2 | 13 |
| k04 film | 11 | 6 | 10 | 4 | 12 | 5 | 8 | 13 | 3 | 7 | 4 | 18 |

- **Üç kancada minör:** k01 G minör, k03 D# minör, k04 E minör. Boşluklar ve yan kanal aynı sonucu veriyor.
- **k02 kararsız:** kancada B ve E perdeleri baskın; B majör ile E minör arasında. Filmde A merkezli (A minör ya da A majör).
- **Mod kesin değil.** İkinci sıradaki anahtar çoğu yerde aynı notaları kullanan ilgili majör (G minör ↔ A# majör, E minör ↔ G majör). Boşluklar kısa olduğu için ikisi güvenle ayrılamıyor.
- Akorttan sapma 12–19 cent (rastgele seste 25). Müzik perdeli ama histogramda gürültü payı var.

### Ses bölgesi

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Bas tepesi, 30–130 Hz (Hz) | 42 – 85 (E1–E2), ortanca 54 | 40 – 120 (E1–A#2), ortanca 50 | 48 – 80 (G1–D#2), ortanca 66 | 37 – 123 (D1–B2), ortanca 54 | 40 – 104 (D#1–G#2), ortanca 65 | 43 – 110 (F1–A2), ortanca 74 | 41 – 116 (E1–A#2), ortanca 65 | boşluklarda en güçlü alçak tepe |
| Gövde, 150 Hz üstü en güçlü tepe (Hz) | 159 – 622 (D#3–D#5), ortanca 283 | 156 – 391 (D#3–G4), ortanca 247 | 157 – 370 (D#3–F#4), ortanca 365 | 164 – 661 (E3–E5), ortanca 236 | 161 – 659 (E3–E5), ortanca 261 | 165 – 554 (E3–C#5), ortanca 247 | 170 – 649 (E3–E5), ortanca 294 | sürekli sesler dahil |
| Yeni başlayan seslerin 150 Hz üstü en güçlü frekansı (Hz) | 167 – 339 (E3–E4), ortanca 295 | 157 – 624 (D#3–D#5), ortanca 246 | 156 – 364 (D#3–F#4), ortanca 258 | 171 – 1733 (F3–A6), ortanca 661 | 153 – 607 (D#3–D#5), ortanca 223 | 158 – 597 (D#3–D5), ortanca 254 | 176 – 706 (F3–F5), ortanca 331 | her olayın eklediği en güçlü ton |

- **Bas:** 40–120 Hz (E1–B2), ortanca 50–74 Hz.
- **Gövde:** 160–660 Hz (D#3–E5), ortanca 236–365 Hz. Alt sınır ölçümün kendi sınırı (150 Hz).
- **Yeni başlayan notalar** da aynı bölgede: ortanca 220–330 Hz. Yalnızca k04 kancasında daha tizler var (ortanca 661 Hz, 1,7 kHz'e kadar).
- Bu satırlar en güçlü spektrum tepesini gösteriyor; tepe çoğu zaman notanın temel sesi ama her zaman değil.

### Nota yoğunluğu

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Boşlukta olay, saniyede | 0,7 | 7,5 | 5,8 | 2,3 | 2,1 | 4,8 | 3,4 | eşik 4 |
| Aynısı, hassas eşik (3) | 1,9 | 7,8 | 7,5 | 2,6 | 3,2 | 5,8 | 4,7 |  |
| Aynısı, katı eşik (6) | 0,2 | 5,2 | 3,2 | 1,3 | 1,3 | 3,6 | 2,4 |  |
| Ölçülen boşluk süresi (sn) | 9,9 | 6,4 | 1,9 | 6,8 | 50,4 | 52,0 | 66,2 | kenarları kırpılmış |

- **Serbest kancalarda seyrek:** k01'de saniyede 0,7, k04'te 2,3 olay.
- **Nabızlı kancalarda sık:** k03'te 5,8, k02'de 7,5. 130 vuruş/dk'da onaltılık notalar saniyede 8,7 eder; k02'nin sayısı buna yakın.
- k03 kancasında ölçülen boşluk yalnızca 1,9 saniye; o sütun kaba.

### Atak

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Olayların yükselişi, ortanca (ms) | 26 | 36 | 24 | 24 | 30 | 24 | 21 | %10 → %90; ölçüm tabanı ~10 ms |
| Sert, 15 ms altı (%) | 29 | 29 | 20 | 29 | 26 | 34 | 41 |  |
| Orta, 15–60 ms (%) | 71 | 58 | 60 | 50 | 52 | 54 | 43 |  |
| Yumuşak, 60 ms üstü (%) | 0 | 13 | 20 | 21 | 23 | 11 | 16 |  |
| Kabarma (en az 6 dB), boşlukta 10 sn'de | 6,0 | 9,4 | 21,3 | 10,2 | 7,7 | 9,0 | 8,6 | bütün karışımın düzeyi |
| Kabarma süresi, ortanca (ms) | 210 | 173 | 85 | 103 | 105 | 48 | 81 | ölçüm tabanı 40 ms |
| 100 ms'den yavaş kabarma (%) | 67 | 83 | 50 | 57 | 51 | 26 | 44 |  |

- **Notalar yumuşak başlıyor.** Olayların yükselişi ortanca 21–36 ms. %20–41'i ölçüm tabanında (sert), %0–23'ü 60 ms'den yavaş.
- **Kabarmalar yavaş.** Boşluk içinde düzeyin en az 6 dB yükseldiği anların ortanca süresi kancalarda 85–210 ms; en az yarısı 100 ms'den yavaş. Ortanca adım 7–10 dB.
- Yavaş kabarmaların çoğu olay sayımına girmiyor: akı ölçüsü ani başlangıçları yakalıyor, 0,2 saniyede açılan bir pad'i yakalamıyor.

## Efektler

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Boşlukta 10 sn'de olay, hepsi | 7 | 75 | 58 | 23 | 21 | 48 | 34 | müzik + efekt |
| Alçak bantta (40–200 Hz) | 0 | 16 | 21 | 2 | 5 | 11 | 8 | vuruş, bas notası |
| Orta bantta (200–2000 Hz) | 4 | 30 | 27 | 12 | 12 | 31 | 20 | nota, pop |
| Tiz bantta (2000 Hz üstü) | 3 | 64 | 48 | 15 | 11 | 35 | 25 | tık, zil, parıltı |
| Bantların payı: alçak / orta / tiz (%) | 0 / 57 / 43 | 14 / 27 / 59 | 22 / 28 / 50 | 5 / 42 / 52 | 19 / 42 / 39 | 14 / 40 / 45 | 15 / 38 / 47 | üç satırın birbirine oranı |
| Eklenen enerji: alçak / orta / tiz (%) | 59 / 36 / 6 | 44 / 54 / 2 | 71 / 26 / 3 | 55 / 43 / 2 | 69 / 28 / 4 | 46 / 49 / 5 | 46 / 48 / 6 | olay başına ortalama |
| Katı eşikte (6) 10 sn'de olay | 2 | 52 | 32 | 13 | 13 | 36 | 24 | yalnızca belirgin olanlar |
| 22–64 Hz olayı, konuşma altında 10 sn'de | 10,7 | 19,0 | 20,0 | 7,4 | 7,0 | 15,3 | 7,0 |  |
| 22–64 Hz olayı, boşlukta 10 sn'de | 6,0 | 10,9 | 26,6 | 4,4 | 6,1 | 10,0 | 4,7 |  |

- **Müzik ile efekt ayrılamadı.** Sayılar ikisinin toplamı. Aynı olay birden çok bantta görünebilir; "hepsi" satırı birleşimdir.
- **Tiz olaylar sayıca çok, enerjice az.** Üç bandın sayımının %39–59'u tizde ama eklenen enerjinin yalnızca %2–6'sı tizde. Enerji alçak ve orta bantta.
- **Alçak olaylar seyrek:** boşlukta 10 saniyede 0–21.
- **Konuşmanın altı:** orta ve tiz olaylar anlatıcının hecelerinden ayrılamadı. Yalnızca 22–64 Hz bandı sayılabildi: konuşma altında 10 saniyede 7–20, boşlukta 4–27. Konuşma altındaki sayıya "p" ve "b" patlamaları da karışıyor.

## Stereo

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Orta / yan, bütün karışım (dB) | 12,5 | 19,4 | 16,0 | 13,7 | 13,1 | 18,7 | 14,3 | anlatıcı ortada olduğu için yüksek |
| Orta / yan, boşluklarda (dB) | 5,6 | 10,1 | 3,3 | 3,8 | 4,9 | 3,8 | 5,3 | müzik + efekt |
| Boşlukta yan kanalın güç payı (%) | 22 | 9 | 32 | 29 | 25 | 30 | 23 |  |
| Boşlukta sol–sağ korelasyonu | 0,57 | 0,82 | 0,36 | 0,41 | 0,51 | 0,41 | 0,55 | 1 = mono |
| Sub bandında orta / yan (dB) | 9,2 | 14,3 | 2,1 | 5,4 | 5,9 | 5,2 | 7,4 |  |
| Bas bandında | 4,4 | 9,2 | 5,9 | 2,9 | 5,0 | 3,5 | 5,4 |  |
| Orta bantta | 1,9 | 5,6 | 2,7 | 3,5 | 2,3 | 2,5 | 3,2 | en geniş bant |
| Tiz bantta | 3,4 | 2,0 | 1,6 | 4,2 | 3,8 | 4,0 | 4,5 |  |

- **Anlatıcı tam ortada.** Bütün karışımda orta kanal yan kanalın 12–19 dB üstünde.
- **Zemin geniş.** Boşluklarda fark 3–6 dB'ye iniyor (k02 kancasında 10 dB); gücün %22–32'si yan kanalda (k02 kancasında %9).
- **En geniş bant orta bant** (250–4000 Hz): orta / yan 1,9–3,5 dB (k02 kancasında 5,6). Sub bandı çoğu yerde daha ortada.

## Anlatıcı

| Ölçü | k01 kanca | k02 kanca | k03 kanca | k04 kanca | k01 film | k02 film | k04 film | Not |
|---|---|---|---|---|---|---|---|---|
| Ses perdesi, ortanca (Hz) | 113 | 122 | 127 | 108 | 114 | 118 | 108 |  |
| Nota | A#2 | B2 | B2 | A2 | A#2 | A#2 | A2 |  |
| %10 – %90 (Hz) | 84 – 170 | 88 – 180 | 88 – 185 | 79 – 158 | 82 – 164 | 86 – 178 | 81 – 159 | tonlama aralığı |

Konuşma hızı script analizinde.

## Kancanın sonu

| Ölçü | k01 | k02 | k03 | k04 | Not |
|---|---|---|---|---|---|
| Kancanın bittiği an (sn) | 70,4 | 98,0 | 73,0 | 80,0 |  |
| Önceki 5 sn → sonraki 5 sn (LUFS) | −15,7 → −15,9 | −15,8 → −15,0 | −15,3 → −15,0 | −15,6 → −15,6 | ses dahil |
| Zemin: önceki 10 sn → sonraki 10 sn (LUFS) | −21,3 → −25,5 | −28,2 → −27,1 | −28,9 → −26,2 | −25,5 → −25,7 | yalnızca sesin sustuğu anlar |
| Zemin adımı (dB) | −4,2 | 1,1 | 2,7 | −0,2 |  |
| 22–64 Hz adımı (dB) | −10,4 | 3,7 | −4,5 | 0,2 | bas girdi mi, çıktı mı |
| Yan kanal adımı (dB) | −9,2 | 1,0 | −2,5 | 0,5 |  |
| En sessiz an (sn, LUFS) | 72,9 sn, −32,1 | 98,0 sn, −28,6 | 73,5 sn, −39,1 | 80,0 sn, −25,7 | ±3 sn içinde, 0,4 sn'lik düzey |
| Alçak frekans tepesi (sn, ×) | 71,6 sn, 7,8× | 99,9 sn, 27,7× | 71,3 sn, 8,3× | 79,0 sn, 14,8× | 250 Hz altı, önceki 60 sn'nin ortancasına göre |
| Yakındaki boşluklar (sn) | 69,3–70,4; 72,5–73,8 | – | 70,2–70,8 | 79,3–80,5 | ±4 sn |

- **Karışımın düzeyi değişmiyor:** önceki ve sonraki 5 saniye arasındaki fark −0,2 ile +0,9 dB.
- **k01:** müzik başlık cümlesinin altında sönüyor (zemin 4 dB, 22–64 Hz bandı 10 dB düşüyor). Cümleden sonra 0,2–0,4 saniyelik neredeyse sessizlik (−31 ile −32 LUFS), ardından yeni parça giriyor.
- **k02:** boşluk yok. Kancadan 1,5–2,5 saniye sonra, anlatıcı konuşurken alçak bir kabarma (250 Hz altı güç ortancanın 28 katı).
- **k03:** son cümleden önce 0,7 saniyelik boşlukta alçak bir vuruş (70,5. saniye); 73. saniyeden sonra bas tamamen çekiliyor.
- **k04:** 1,2 saniyelik boşlukta zemin tek başına (−25 LUFS), üç yumuşak nota. Düzeyde adım yok, müzik aynı parçayla sürüyor.

## Kanca saniye saniye

Bant düzeyleri yarım saniyelik pencerelerden (dBFS), "yan" yan kanalın düzeyi. Tahmin olan yerler işaretli.

### k01 (12,1 – 70,4 sn)

- **12,1–14,8 sn:** anlatıcı ilk cümlede (−13 LUFS). Sub bandı (20–60 Hz) −22 ile −27 dBFS; 12,1–13,5 arasında yedi alçak darbe, çoğu ikişerli (aralarında 0,18–0,23 sn). Kalp atışı efekti olabilir (tahmin).
- **14,8–20,6 sn:** altı saniyede dört boşluk. Zemin tek başına −28 LUFS, yani sesin 14–15 dB altında. Neredeyse hepsi 250 Hz'in altında (orta bant −36 ile −45, tiz −49 ile −68 dBFS). 18,3, 19,6 ve 20,2. saniyelerde 200–225 ms'de açılan 6–12 dB'lik kabarmalar.
- **26–39 sn:** zemin neredeyse kayboluyor. Sub bandı −45 ile −50 dBFS (öncekinden 13–18 dB aşağı), yan kanal −41 ile −50. 33,0 ve 36,5. saniyelerdeki boşluklar −35 ve −37 LUFS, sesin 22 dB altı. Tek belirgin olay 28,4. saniyede (385 Hz).
- **39,0–41 sn:** müzik giriyor. Sub bandı bir saniyede −49'dan −26 dBFS'e, yan kanal −46'dan −31'e çıkıyor. Bundan sonra boşluklar −23 ile −27 LUFS.
- **44–62 sn:** sabit zemin (sub −27 ile −40, yan −27 ile −38). Zayıf bir nabız (130 vuruş/dk, puan 0,13).
- **63–66 sn:** kabarma. Sub bandı −29'dan −15 dBFS'e (65,0. saniye), yan kanal −28'den −18'e. 68. saniyede eski düzeyine iniyor.
- **69,3–73,8 sn:** 1,1 saniyelik boşluk, sonra başlık cümlesi. Cümle boyunca zemin sönüyor (sub −26'dan −43'e, yan −32'den −47'ye). 72,5. saniyede −31 LUFS. 72,7. saniyede yeni parça yumuşak bir notayla giriyor (233 Hz, 65 ms'de +22 dB); 73. saniyede bas dönüyor.

### k04 (0 – 80 sn)

- **0–1,4 sn:** film sessizlikten açılıyor (ilk yarım saniye −44 LUFS). Anlatıcı 0,6. saniyede başlıyor, müzik yok: yan kanal −61 dBFS. 1,4. saniyede zemin giriyor (yan −29, sub −27).
- **4–10 sn:** bas çekiliyor (sub −39 ile −43), pad kalıyor (yan −30 ile −34). Boşluklar −24 LUFS.
- **10,5–12,2 sn:** alçak kabarma. Sub −32'den −24'e; 12,0. saniyede alçak bir nota (82 Hz) ve üstünde tiz bir tık (1,6 kHz).
- **19,9–21,1 sn:** 1,2 saniyelik boşluk. Zemin tek başına −26 ile −24 LUFS, 410 ms'de açılan bir kabarma.
- **27,5–30 sn:** cümlenin sonunda kabarma tepesi (28,0. saniyede sub −22, yan −24). Ardından 1,2 saniyelik boşluk: −28 LUFS, alçak notalar (47–70 Hz), tiz yok (−53 dBFS).
- **30–43 sn:** yan kanal inceliyor (32–33 ve 42–43. saniyelerde −45 ile −49 dBFS): zemin daralıyor. 38,3 ve 38,5. saniyelerde iki orta nota (398 ve 661 Hz).
- **43,2–44,5 sn:** vurgu. Boşlukta 11 dB'lik kabarma; 44,0. saniyede sub −23, yan −26.
- **54–78 sn:** sabit nabız (93 vuruş/dk). Sub −34 ile −39, yan −30 ile −44.
- **79,3–80,5 sn:** kancanın sonu. 1,2 saniyelik boşluk, zemin −25 LUFS, üç yumuşak nota (165, 392, 82 Hz). Sessizlik yok, vuruş yok.

### k02 ve k03, kısaca

- **k02:** ilk iki saniye kuru ses, müzik yok (yan kanal dijital sessizlik). Müzik ilk boşlukta, 2,2–2,4. saniyede iki notayla giriyor (247 ve 169 Hz). 9,5–10,5. saniyede alçak bir vuruş (sub −24 dBFS, öncesinden en az 20 dB yukarı). Müzik girdikten sonra 130 vuruş/dk'lık sabit nabız.
- **k03:** baştan sona nabızlı. 70,2–70,8. saniyedeki boşlukta alçak vuruş (sub −43'ten −27'ye, yan −40'tan −26'ya); bir sonraki cümle bu vuruşun üstüne geliyor.

## Ölçülemeyenler

- **Konuşmanın altındaki orta ve tiz efektler.** Anlatıcının hecelerinden ayrılamadı; konuşma altında yalnızca 22–64 Hz bandı sayıldı.
- **Müzik ile efektin ayrımı.** İkisi aynı kanalda; hangi olayın nota, hangisinin efekt olduğu söylenemiyor. Müziğin ızgarasına oturan ve oturmayan olaylar da ayrılmadı.
- **16 kHz'in üstü.** Kaynak AAC 128 kb/sn; codec kesmiş.
- **Kısmanın kesin değeri.** Üç dolaylı tahmin var; hepsi küçük ama hiçbiri kusursuz.
- **Yarı ya da çift tempo, 4:3 oranlı tempo.** Vuruş 80–160 arasında arandı.
- **Majör ile ilgili minörün ayrımı.** Boşluklar kısa.
- **10 milisaniyeden kısa ataklar.**
- **Çalgı türü, tını, yankı süresi.** Ölçülmedi.

## Bir kopya için hedefler

40 saniyelik bir kanca için, dört kancanın aralığından:

- **Bütünleşik düzey:** −15 LUFS (aralık −14,8 ile −16,2). Ses aralığı 3 LU'nun altında. Gerçek tepe −2,5 dBTP civarı.
- **Ses:** konuşma sürerken −14 ile −15 LUFS.
- **Zemin:** boşlukta −25 ile −27 LUFS, yani sesin 11–12 dB altında (ağırlıksız RMS ile 8–9 dB). 300–4000 Hz bandında 12–15 dB altında.
- **Kısma:** yok ya da en çok 2 dB. Zemin sabit düzeyde aksın; hareketi notalar ve kabarmalar versin.
- **Boşluk:** konuşma sürenin %70–84'ü. 40 saniyede 2–10 boşluk, her biri 0,7–1,2 saniye.
- **Bant dengesi (zemin):** sub %35–50, bas %33–44, orta %15–21, 4 kHz üstü %0,5'ten az. En güçlü oktav 63 Hz. Spektrum merkezi 190–250 Hz.
- **Tempo:** iki yol var.
  - Serbest başla, nabzı sonradan getir (k01, k04: 93 ya da 130 vuruş/dk).
  - Baştan sabit nabız (k02: 130, k03: 101 ya da 135 vuruş/dk).
- **Ton:** minör. E minör ya da G minör.
- **Ses bölgesi:** bas E1–B2 (40–120 Hz, ortanca 50–66 Hz). Gövde D#3–E5 (160–660 Hz), ortanca 240–360 Hz (A#3–F#4). Yeni notalar 150–700 Hz. 700 Hz'in üstünde yalnızca seyrek parıltılar.
- **Nota yoğunluğu:** serbest bölümde saniyede 0,7–2,3; nabızlı bölümde 5,8–7,5.
- **Atak:** yumuşak başlangıç, ortanca 24–36 ms. Kabarmalar 7–10 dB, 85–210 ms.
- **Efekt bantları (10 saniyelik boşlukta):** alçak 0–21, orta 4–30, tiz 3–64 olay. Tiz olaylar sayıca çok ama enerjinin %2–6'sı.
- **Stereo:** ses tam ortada. Zeminde orta / yan 3–6 dB (gücün %22–32'si yan kanalda); en geniş bant 250–4000 Hz, sub daha ortada.
- **Başlık anı:** düzeyde adım yok (0 ± 1 dB). Hemen öncesinde 0,7–1,2 saniyelik boşluk. İki saniye içinde alçak bir kabarma (250 Hz altı güç ortancanın 8–28 katı). İstenirse k01 kalıbı: müzik başlık cümlesinin altında söner, 0,2–0,4 saniyelik neredeyse sessizlik, sonra yeni parça yumuşak bir notayla girer.
