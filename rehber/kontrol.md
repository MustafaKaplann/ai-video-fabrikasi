# Kontrol: taslağı nasıl denetlersin

## Ölçüt
"İzleyeni ekranda tutuyor mu?" Düzeltilecekler: ana mesaj okunmuyor, karakter kadraj dışında, espri anlaşılmıyor,
boş ya da donmuş kare, sesle görüntü kaymış, ses fazladan konuşmuş. Küçük kesik yazı ve hafif çakışma için tur açma.

## 1. İzlet ve dinlet (Gemini API)
```bash
py fabrika.py izle <video.mp4>                       # hazır istek: anlatımı bozan hatalar
py fabrika.py izle <video.mp4> --soru "3. saniyedeki sayı okunuyor mu?"
py fabrika.py kare <video.mp4> 3.2 --cevre 0.15      # bulguyu doğrula: o an ve 0,15 sn öncesi/sonrası (taslaklar/_kareler/)
```
Videoyu kare kare ayırarak inceleme; Gemini'ye izlet. Video kullanıcının Gemini API anahtarıyla Google'a gönderilir;
bunu kullanıcıya ilk kullanımda söyle. Araç `gemini-flash-latest` ile başlar, yoğunsa (HTTP 503) bekleyip
`gemini-3.8-flash`, sonra `gemini-3.5-flash-lite` dener; yoğun saatlerde birkaç dakika sürebilir.
Birden fazla anahtar kayıtlıysa hata veren anahtardan sıradakine kendisi geçer; video o anahtarla yeniden gönderilir.

**Bulgu iddiadır.** Gemini "0:12'de yazı kesik" dediyse kullanıcıya hemen aktarma: `kare` ile o kareye kendin bak.
Doğrulayamadığını "model böyle dedi, karede göremedim" diye ayrı yaz.

**Gemini videoyu saniyede 4 kareyle izler.** 0,25 sn'den kısa olayları kaçırır. İlk gerçek denemede (Pisa taslağı,
2026-12-22) "altyazıda şu kelime atlanmış" diyen 3 bulgunun üçü de yanlıştı: tek kelimelik altyazılar ("Bakın" 0,20 sn,
"çünkü" 0,08 sn) ekrandaydı, yalnız kısaydı. Aynı denemedeki "kesmeden önce karakter değişiyor" bulgusu ise doğruydu
(~0,3 sn). Altyazı ve kısa olay bulgularını kelime saatlerine (`words.json`) bakıp o ana `fabrika.py kare` ile doğrula; kesme
çevresindeki bulgularda kareleri 0,1–0,15 sn arayla al.

## 2. Ses yüksekliğini ölç (yerelde)
```bash
py fabrika.py olc <video.mp4>
```
ffmpeg, CPU, birkaç saniye; dosya bilgisayardan çıkmaz. Hedef: I ≈ -14 LUFS, true peak < -1 dBFS. Gemini'ye ses
seviyesi sorma, güvenilmez.

## 3. Dosya
`ffprobe` ile süre, çözünürlük, ses akışı var mı. Render sırasında görülen tek
`Failed to load resource: 404` uyarısı her motorda çıkıyor ve sonucu etkilemiyor.

## Örnek (referans) video incelemek
Kullanıcı bir tarz için örnek video verirse: `py fabrika.py izle <örnek.mp4> --soru "Renk, kamera, kurgu temposu, altyazı,
müzik ve anlatım temposunu ölçülebilir ayrıntılarla anlat."`. Örneğin havasını yakala; birebir kopyalama.
