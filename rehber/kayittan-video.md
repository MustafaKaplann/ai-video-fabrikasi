# Kayıttan video: `ses-kutusu/viral/`

Bu klasöre konan ses ya da video için **konu sorma: konuyu, havayı ve espriyi kayıttan çıkar.** Kullanıcının kendi sesi
`ses-kutusu/kendi-sesim/` klasöründedir; orada konu sorulur ve bu rehber geçmez ([ses.md](ses.md)). İki yol var:

| | A. Sesi canlandır | B. Benzer senaryo yaz |
|---|---|---|
| Ne olur | Kayıttaki ses aynen kullanılır, sahneler o sese göre kurulur | Videonun neden tuttuğu incelenir, aynı havada yeni ve komik bir senaryo yazılır |
| Ses | Kutudaki kayıt | Gemini (`--gemini`) |
| Ne zaman | **Varsayılan:** başka bir şey söylenmediyse | "Benzerini yap", "bundan esinlen", "buna göre komik bir şey yaz" |

Hangi yol diye sorma: varsayılan A. Kayıtta konuşma yoksa ya da kullanıcı benzerini istediyse B. Stil söylenmediyse kayda en uygun stili
seç ve nedenini bir cümleyle söyle (kısa komik diyalog çoğu zaman cop-adam ya da yumurta). Yatay/dikey kuralı aynen geçerli.

## Önce incele (iki yolda da)
Kayıt Google'a gider; kullanıcıya ilk kullanımda söyle. Anahtar yoksa kullanıcıdan kaydı anlatmasını ve metnini iste.
```bash
py fabrika.py izle "ses-kutusu/viral/<ad>" --soru "Bu kayıt neyi anlatıyor? Sırayla yaz: 1) konu, bir cümle 2) kimler konuşuyor, her birinin havası 3) saniye saniye ne oluyor 4) ilk 2 saniyede dikkati çeken şey 5) komik ya da şaşırtıcı an ve neden işe yaradığı 6) tempo ve bitiş. Emin olmadığını belirt."
```
Kullanıcıya bir iki cümleyle ne anladığını söyle ("Kayıtta iki kişi ... tartışıyor, espri sondaki ... anında"); yanlış
anlaşıldıysa baştan düzelir.

## A. Sesi canlandır
1. Konuşmayı kelimesi kelimesine yazıya dök ([ses.md](ses.md) → "Kaynak seçimi") ve motorun metin dosyasına yaz. Söz ekleme, çıkarma.
2. `py fabrika.py ses <stil> <ad>`: kayıt kutudan alınır, hızı değişmez.
3. **Senaryoyu değiştirme:** klipte kim, nerede, sırayla ne yapıyorsa onu canlandır; başı ve sonu da aynı kalsın. Yeni olay,
   mekân, karakter, ters köşe ya da tabela ekleme. Yalnız ses varsa sahneyi sözlerin anlattığı olaydan kur.
   Mizah çizgi karakterlerin mimiğinden ve oyunculuğundan gelsin.
4. **Sesi olduğu gibi bırak:** kesme, bip koyma. **Küfür seste duyulur, yalnız yazıda sansürlenir:** altyazıda ilk harf kalır, gerisi yıldız (`O*****`).
   Net duyulmayan sözü uydurma, altyazısız bırak.
5. Karakterler isimsiz çizgi karakter olsun: gerçek kişinin yüzünü, kurum armasını ve adını çizme.
- Hizalama "DUSUK" derse altyazı saatleri yanlıştır: kelime saatlerini ölçüp altyazı dosyasını elle düzelt.
- Araç sesi kelimelere göre hizalar: içinde anlaşılır **konuşma** olmalı. Yalnız müzik, gülme ya da efekt varsa A olmaz;
  kullanıcıya söyle ve B ile devam et.

## B. Benzer senaryo yaz
1. İncelemeden **kalıbı** al: kanca, gerilim, ters köşe, tempo, bitiş. Yeni bir durum, yeni karakterler ve yeni sözler yaz.
   Diyaloğu, karakteri, markayı ve görüntüyü birebir kopyalama; videodaki gerçek kişiyi canlandırma ya da küçük düşürme.
2. Bir iki cümlelik fikri kullanıcıya göster, sonra senaryoyu yaz.
3. `py fabrika.py yeni ...` sonrası örnek videoyu kutudan hikâyenin `voice/kaynak/` klasörüne taşı (kutuda kalırsa sonraki
   videonun sesi sanılır), sonra `py fabrika.py ses ... --gemini`.

## Kullanıcıya söyle (bir kez, kısa)
A yolunda ses başkasınınsa: platform videoyu sessize alabilir, kaldırabilir ya da gelirini hak sahibine verebilir; izinli
ses ya da uygulamanın kendi ses kitaplığı daha güvenlidir. Karar kullanıcının. B yolunda söz ve görüntü yeni olduğu için bu risk çok daha düşüktür.
