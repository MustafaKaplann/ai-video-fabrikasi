# Tuzaklar (gerçekten yaşananlar)

- **Yolda ya da dosya adında boşluk olabilir.** Kabukta her yolu tırnak içine al. Arka plana atılan komutlarda (`&`) `cd`
  alt kabukta kalır; bir kopyalama komutu bu yüzden yanlış klasörde çalışıp başarısız oldu. Mutlak yol kullan.
- **Windows:** `python3` yerine `py`. Konsol Türkçe karakterleri bozarsa çıktı UTF-8'e ayarlanır (`fabrika.py` yapıyor).
- **Örnek hikâyeleri render etmek onları değiştirir:** `--cues` ve `mix.py` hikâyenin `audio/` dosyalarını yeniden yazar,
  çöp adam `out-raw.mp4` / `final.mp4` yazar. Motor git deposuysa `git status` ile bak, gerekirse `git checkout -- <dosya>`
  ile geri al. Commit yok.
- **Gemini üslup yönergesini sesli okudu** (eski uçta, Türkçe ve İngilizce). Türkçe Whisper dökümü İngilizce yönergeyi
  göstermedi; yalnız ilk kelimenin 3,7 sn sürmesinden anlaşıldı. Üslup yalnız `--uslup` ile.
- **Gemini kotası:** paralel istek = 429. Sesleri tek tek üret. Aynı Google projesinin iki anahtarı aynı kotayı paylaşır.
- **Whisper modeli kendiliğinden iner:** kurulu olmayan bir model adı yazınca GB'larca indirme sormadan başlar. Yalnız fabrikanın
  kullandığı modellerle çalış (`small`, `large-v3-turbo`); ilk indirme gerekiyorsa kullanıcıya boyutunu söyle, izin al.
- **Whisper ve bellek:** iki Whisper aynı anda çalışınca biri çöktü (segmentation fault). Tek tek.
- **cop-adam ağır sahneler:** 21+ plan ve 30+ ses etiketinde `hyperframes check/snapshot/render` zaman aşımına düşer;
  çözümü motorun SKILL.md'sinde (5. adım). Proje klasöründe ikinci bir `*.html` bırakma (`multiple_root_compositions`).
- **para skeç sesleri:** karakter perdesi için ffmpeg'in `rubberband` filtresi gerekir (bu makinedeki full build'de var).
- **Kadraj:** para, kurzgesagt, siluet ve belgesel hem yatay hem dikey çıkar; söylenmediyse kullanıcıya sor, kendiliğinden seçme.
- **Belgesel "SÜRE AŞILDI" diyor:** dikey sınırı 30 saniye. Söylediği kadar kelime çıkar; sesi hızlandırma, sınırı değiştirme.
- **Yumurta kadraj hataları** (Pisa videosunda düzeltilenler): açılışta karakterin önüne giren nesne, kadraj dışına taşan
  bina ya da tabela, direğin arkasında kalan karakter. Taslakta özellikle bunlara bak.
- **Gemini (`izle`) 4 kare/sn izler:** kısa tek kelimelik altyazıları "atlanmış" sanar. Altyazı bulgusunu kelime saatinden doğrula ([kontrol.md](kontrol.md)).
