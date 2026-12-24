# Ses kutusu

Dosyayı hangi klasöre koyduğun, videonun nasıl yapılacağını belirler:

| Klasör | Ne koyulur | Ajan ne yapar |
|---|---|---|
| `kendi-sesim/` | Kendi seslendirmen | **Konuyu sorar**, videoyu o sesle yapar |
| `viral/` | Viral bir video ya da sesi | **Konu sormaz**; kaydı inceler, klipte ne oluyorsa onu kendi sesiyle canlandırır, hikâyeyi değiştirmez ("benzerini yap" dersen yeni, komik bir senaryo yazar) |

- **İki klasör de boşsa** ses Gemini ile üretilir.
- **Birden fazla dosya varsa** ajan hangisini kullanacağını sorar.
- Videonun yalnız sesi alınır, görüntüsü kullanılmaz. Ses hızlandırılmaz, yavaşlatılmaz. Videoda ses yoksa araç durur ve söyler.
- Videoda müzik ya da efekt varsa konuşmayla birlikte gelir; araç konuşmayı müzikten ayırmaz.
- Kullanılan dosya, hikâyenin `voice/kaynak/` klasörüne taşınır; klasör yeniden boşalır.

Ses biçimleri: wav, mp3, m4a, aac, ogg, flac, opus.
Video biçimleri: mp4, mov, mkv, webm, avi, m4v, wmv, flv, mpg, mpeg, 3gp, ts, mts.
