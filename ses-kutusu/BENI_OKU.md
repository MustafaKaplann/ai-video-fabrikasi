# Ses kutusu

Bir videoyu kendi sesinle (ElevenLabs, kayıt vb.) yaptırmak istiyorsan ses dosyasını buraya koy.
Video da koyabilirsin: yalnız sesi ayrılıp kullanılır, görüntüsü kullanılmaz.

Konu yazmana gerek yok: ajan kaydı inceleyip konuyu kendisi çıkarır. Viral bir video koyduysan sesini canlandırmasını ya da
benzer, komik bir senaryo yazmasını isteyebilirsin.

- **Burada tek bir ses ya da video dosyası varsa** ajan videoyu o sesle üretir. Ses hızlandırılmaz, yavaşlatılmaz.
- **Klasör boşsa** ses Gemini ile üretilir.
- **Birden fazla dosya varsa** ajan hangisini kullanacağını sorar.

Kullanılan dosya, hikâyenin `voice/kaynak/` klasörüne taşınır; kutu yeniden boşalır.
- **Videoda ses yoksa** araç durur ve söyler.

Videoda müzik ya da efekt varsa konuşmayla birlikte gelir; araç konuşmayı müzikten ayırmaz.

Ses biçimleri: wav, mp3, m4a, aac, ogg, flac, opus.
Video biçimleri: mp4, mov, mkv, webm, avi, m4v, wmv, flv, mpg, mpeg, 3gp, ts, mts.
