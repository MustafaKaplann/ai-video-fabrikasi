# Ses

## Kaynak seçimi
`py fabrika.py ses <stil> <ad> --ses <ayar>` önce ses kutusunun iki klasörüne bakar: `ses-kutusu/kendi-sesim/`
(kullanıcının kendi sesi; konu sorulur) ve `ses-kutusu/viral/` (viral kayıt; konu sorulmaz, [kayittan-video.md](kayittan-video.md)).
Kutuda ne olduğunu `py fabrika.py kutu` gösterir. Ses iki klasörde de aynı kurallarla işlenir:
- **Tek ses dosyası var** (wav, mp3, m4a, aac, ogg, flac, opus): video o sesle yapılır. Dosya hikâyenin `voice/kaynak/`
  klasörüne taşınır, kutu boşalır. Hızı ve boşlukları değiştirilmez. Dil İngilizceyse `--dil en`.
- **Tek video dosyası var** (mp4, mov, mkv, webm, avi…): videonun sesi ayrılır (`voice/kaynak/<ad>_ses.wav`) ve aynı kurallarla
  kullanılır; görüntüsü kullanılmaz. Videoda ses yoksa araç durur, kullanıcıya söyle. Videodaki müzik ve efektler konuşmayla
  birlikte gelir, ayrılmaz; duyuluyorsa kullanıcıya söyle. `--dosya video.mp4` de aynı şekilde çalışır.
- **Kayıtta ne söylendiği bilinmiyorsa** önce yazıya dök; metin sesle kelimesi kelimesine aynı olmalı (kayıt Google'a gider):
  `py fabrika.py izle "ses-kutusu/<klasör>/<ad>" --soru "Konuşmayı kelimesi kelimesine yaz. Özetleme, düzeltme, yorum ekleme; yalnız söylenen metni ver."`
  Çıkan metni motorun metin dosyasına (aşağıdaki tabloda "Girdi") yaz, özel adları ve sayıları kullanıcıya kontrol ettir,
  sonra `py fabrika.py ses` çalıştır. Anahtar yoksa metni kullanıcıdan iste.
- **Kutu boş:** ses Gemini ile üretilir (`--ses` ayarıyla).
- **Birden fazla ses/video dosyası:** araç durur; kullanıcıya hangisini kullanacağını sor, sonra `--dosya "ses-kutusu/<klasör>/<ad>"`.
- Kutuda dosya olsa da Gemini istenirse: `--gemini`. Kutu dışındaki bir dosya için: `--dosya yol.wav`.
- Satır motorlarında (para, kurzgesagt, siluet) tek ses dosyası `voice/satirlar.json`'daki satırlara Whisper kelime
  saatleriyle otomatik bölünür (`voice/satir/<id>.wav`). Bunun için önce satirlar.json, sesle **aynı metinle** yazılmalı;
  kelime sayısı tutmazsa araç durur. Satır araları motorun zamanlamasıyla yeniden kurulur, konuşmanın kendisine dokunulmaz.

## Ses ayarları (`ortak/sesler.json`)

| Ayar | Gemini sesi | Tarif |
|---|---|---|
| `tr-erkek` | `tr-tr-storyteller-1` | 61 yaşında İstanbullu anlatıcı; derin, kadifemsi, acelesiz |
| `tr-kadin` | `tr-tr-tutor-1` | 52 yaşında öğretmen; enerjik, sıcak |
| `en-kadin` | `Laomedeia` | neşeli, enerjik; sosyal medya için |
| `en-erkek` | `Puck` | neşeli, enerjik, sıcak |

Bütün sesler (2150 ses, 54 dil): `gemini-sesleri.md` / `.csv`. `--ses` doğrudan bir ses kimliği de alır (örn. `--ses Charon`).
30 stüdyo sesi (Puck, Charon, Kore…) Türkçe de konuşur. Yeni ayar eklemek için `sesler.json`'a bir satır yaz.

## Motor başına ne üretilir

| Stil | Girdi | Çıktı |
|---|---|---|
| yumurta | `voice/script.txt` | `ham.wav` → Whisper kelime saatleri → boşluk kısaltma → `voice.wav`, `words.json`, `env.json` (dudak) |
| para, kurzgesagt, siluet | `voice/satirlar.json` (`id`, `kim`, `text`) | `voice/satir/<id>.wav`. Konuşmacıya göre ses: `--kim anlatici=tr-erkek,sen=tr-kadin` |
| belgesel | `hikaye.json` planlarındaki `metin` | ~130 kelimelik parçalar `voice/parca/`, kelime saatleri `voice/zaman.json`. Kota biterse aynı komut kaldığı yerden sürer |
| cpp-3d, papercraft, explainer, pixelcore | `hikaye.json` planlarındaki `metin`, `muzik`, `efekt` | belgeselin ses hattı: `voice/zaman.json`, bitmiş karışım `audio/mix.wav`, sahnenin okuduğu zamanlar `sahne/zaman.js` ya da `zaman.hpp`. Konuşma yalnız fabrikanın; müzik ve efekt karışık (aşağıda) |
| cop-adam | `script.txt` | `voice/voice.wav` → `assets/voice.mp3`, `captions.json`, `captions.js` |

## Çok sesli çöp adam (her karakter kendi sesiyle)
Projeye `script.txt` yerine `replikler.json` yaz; `py fabrika.py ses cop-adam <ad>` gerisini yapar:
`[{"kim": "ev-sahibi", "text": "<sigh> Olmaz öyle şey."}, {"kim": "emlakci", "text": "Olur!", "bosluk": 0.1}]`
- `kim`, `ortak/sesler.json` ya da `ortak/yerel.json` içindeki bir ses ayarıdır ve `"uslup"` alanı zorunludur. Kullanıcının kendi karakterlerini `ortak/yerel.json`'a yaz
  (yoksa oluştur; depoya girmez, güncelleme dokunmaz): `{"sesler": {"ev-sahibi": {"ses": "Algenib", "dil": "tr", "uslup": "huysuz, tok sesli yaşlı adam; orta tempo", "tarif": "ev sahibi"}}}`.
  Ses adları: `gemini-sesleri.md`. Kadroyu önce kısa bir denemeyle kullanıcıya dinlet, onaylayınca değiştirme. Karakterin sesi ve üslubu **hiçbir bölümde değişmez**;
  duyguyu replikteki ses etiketleriyle ver. `"referans"`: onaylanmış kaydın yolu; ses belirgin saparsa araç üç kayıt daha okutup en yakınını seçer, yine sapıksa uyarır.
- `"ic": true`: karakter içinden konuşur; aynı ses hafif yankıyla çıkar, sahnede ağzı oynamaz (`KONUSMA` içinde de `ic` yazar).
- `"altyazi"`: altyazıda görünecek yazı (aynı kelime sayısı). Küfür seste kalır, altyazıda yıldızlanır: `"S*****..."`.
- Karakterin bütün replikleri tek istekte okutulup bölünür: ayrı isteklerde aynı ses başka biri gibi çıkabiliyor.
- Çıktı: `voice/voice.wav`, `script.txt` (altyazı için) ve `konusma.js` (`KONUSMA`: kim, bas, son; sahnede konuşanı oynatmak için).
- Kısa videoda en çok 3 konuşan. `ses-kutusu/`'nda dosya varsa yine o kullanılır.

## cpp-3d, papercraft, explainer, pixelcore: müzik ve efekt karışımı
cpp-3d, papercraft, explainer ve pixelcore videolarında fabrikanın müziği ile dört reponun müzik ve efektleri birlikte kullanılır. Hepsi her motorda çalışır; motorun adına değil videonun havasına bak.
Bütün müzikler aynı akorları ve aynı tempoyu (96 vuruş) çalar, bu yüzden her karışım uyumludur. Adlar: `py ortak/repo_ses.py liste`.

| Videonun havası | Müzik | Efekt |
|---|---|---|
| Uygulama, ürün tanıtımı | `explainer:bento_warm` + `papercraft:arp`; hareketliyse `pixelcore:davul` | `explainer:pop`, `click`, `whoosh`, `chime` |
| Ev, mahalle, sıcak hikâye | `umut` + `papercraft:piyano` | `papercraft:ac-orta`, `adim-ahsap`, `cpp:tahta`; `ortam`: `ruzgar` |
| Sinema, gösterişli mekân | `cpp:yayli` + `cpp:telli`; doruk için `cpp:davul` | `explainer:riser`, `sub_drop`, `cpp:altin` |
| Teknoloji, veri | `explainer:cyber_grid` + `pixelcore:bas` | `explainer:data_tick`, `radar_ping` |
| Oyun, nostalji | `pixelcore:arpej` + `bas` + `davul` | `pixelcore:pickup`, `jump`, `ui_select` |
| Gerilim, uyarı | `gerilim` + `cpp:davul` | `vurus`, `gok`, `explainer:glitch` |

- Bir planda en çok bir fabrika müziği (`sakin`, `umut`, `karanlik`, `gerilim`) ve üstüne 1-2 katman; konuşmalı planda daha az. Katman yüksekliği `{"ad": ..., "g": 0.6}`.
- Yalnız repo müziği olan planın akorları umutludur; koyusu için plana `"hava": "karanlik"` yaz.
- Müzik ya da efekt değişince `py fabrika.py ses` yeniden çalıştırılır; metin aynıysa konuşma yeniden üretilmez.
- Repo sesleri başlıksız Chrome'da birkaç saniyede üretilir; konuşma buradan hiç geçmez.

## Mimik ve duygu: sesi canlandır (zorunlu adım)
Düz okunan ses videoyu öldürür. Her seslendirmede **iki araç birlikte** kullanılır:

**1. Ses etiketleri: metnin içine, sesin çıkacağı yere.** Gemini 3.8 TTS açılı parantezli etiketleri seslendirir
(etiket adları İngilizce kalır, metin Türkçe olabilir):

| Ne için | Etiketler |
|---|---|
| Duraklama | `<short pause>`, `<long pause>` |
| Nefes, iç çekme | `<breath>`, `<heavy breath>`, `<sigh>`, `<exhales>`, `<gasp>` |
| Fısıltı | `<whispering>` (etiketten sonraki söz fısıltıyla) |
| Gülme | `<laugh>`, `<chuckle>`, `<giggle>`, `<snicker>`, `<cackle>` |
| Korku, acı | `<whimper>`, `<sob>`, `<scream>`, `<shriek>`, `<groan>` |
| Diğer | `<yawn>`, `<cough>`, `<throat-clearing>`, `<tsk>`, `<shout>` |

Örnek (korku): `Gece üçü on geçiyor. <short pause> Dişlerini fırçalıyorsun. <breath> Elini kaldırıyorsun... <long pause> <whispering> Yansıman bir saniye sonra kaldırıyor.`
- Yalnız insan sesleri: alkış, kapı, gök gürültüsü gibi efektleri etiketle yapma, onlar motorun müziği/efektidir.
- Her satıra bir iki etiket yeter; her kelimeye koyma. En güçlü anı (sürpriz, sırıtma, son soru) etiketle işaretle.
- **Fısıltıyı az kullan:** `<whispering>` etiketten sonraki bütün sözü fısıldatabilir. Yalnız gereken tek sözde kullan ve cümlenin sonuna
  koy. Üsluba "fısıltı" ya da "alçak sesli" yazmak metnin tamamını fısıldatır.
- Etiketler altyazıya ve kelime sayımına **girmez**: araç onları ayıklar (`ortak/etiket.py`). satirlar.json'daki ve
  script.txt'deki metne etiketleri doğrudan yazabilirsin; ses-kutusu'ndaki hazır sesle aynı metin yine eşleşir.

**2. Üslup (`--uslup` ya da satır başına `"uslup"`): duygu ve tempo.** Kısa ve yönlendirici yaz: `"tok, gergin,
orta tempo"`, `"neşeli, hızlı, şaşkın"`. Üslubu **asla metnin içine yazma** (model yönergeyi sesli okur). Yaş, cinsiyet gibi
sabit özellikler üsluba değil ses seçimine aittir.
- Satır motorlarında satırın havası değişiyorsa satirlar.json'a satır başına yaz: `{"id": "L07", "text": "<whispering> O indirmiyor.", "uslup": "donuk, ürkütücü, yavaş"}`.
  Satırın üslubu yoksa `--uslup` kullanılır.
- Tempo üsluptan çok etkilenir: "uzun, gerilimli duraklamalar" 38 kelimeyi 40 saniyeye uzattı; "akıcı, orta tempo" 28,8 sn
  verdi. Hedef süreyi tutturmak için tempoyu üslupla ayarla, sesi asla hızlandırma.
- Tek anlatıcılı kısa videoda bütün metni **tek istekte** okutup (`ortak/gemini_ses.py metin.txt ses.wav --uslup ...`)
  `fabrika.py ses ... --dosya ses.wav` ile satırlara bölmek tonu baştan sona tutarlı yapar; satır satır üretmek satırlar
  arasında farklı ruh hâli istendiğinde iyidir.
- Üretimden sonra dinlet: `py fabrika.py izle` ile "etiketler (iç çekme, fısıltı, duraklama) duyuluyor mu, ses düz mü?" diye sor.

## Bilinen sorunlar
- **Fazladan konuşma:** Araç, süre kelime sayısına göre uzunsa `UYARI` basar. Yumurtada ilk kelimenin süresine bak
  (`kelime_saat.py` 1,5 sn'den uzun kelimeyi uyarır). Şüphede `py fabrika.py izle` ile dinlet.
- **Kota (429):** Ücretsiz katmanda istekleri **aynı anda gönderme**; 30 paralel istekte 27'si reddedildi. Araç sınıra
  takılan anahtardan sıradaki anahtara geçer; hepsi dakikalık sınırdaysa bekleyip tekrar dener, hepsinin günlük kotası dolduysa durur. Kota dolduysa kullanıcıya söyle, ses üretmeyi bekletebilir ya da
  ücretli plana geçebilir.
- **Denendi (2026-12-22), kullanıcının kaptan sesinin ilk 25,6 sn'siyle (ElevenLabs, hız değiştirilmeden kısaltıldı):**
  yumurta (62/62 kelime hizalandı, süre aynı), cop-adam (62/62 hizalama, uçtan uca taslak video, -14,1 LUFS; Gemini izledi:
  ses net, cümle tamam), para (8 satıra bölündü; birleştirilince 61/62 kelime birebir duyuldu, kesik kelime yok). Satır
  bölme siluet'te de denendi. Kutudan alınan dosya her seferinde hikâyenin `voice/kaynak/`'ına taşındı, kutu boşaldı.
- **Gemini ile üretim denendi (2026-12-22):** `tr-erkek` (`tr-tr-storyteller-1`), `v1beta/interactions` ucu: 8 kelimelik
  cümle 3,6 sn, Whisper 8/8 kelimeyi birebir duydu, yönerge sesli okunmadı. `tr-kadin`, `en-kadin`, `en-erkek` henüz denenmedi.
- **Kota:** ücretsiz katmanda ses kotası küçük. Önce metni kesinleştir, sonra tek seferde üret; deneme için tekrar tekrar üretme.
- **Whisper** (yalnız yumurta): CPU'da yaklaşık 8,7 GB bellek; iki kopya aynı anda çalıştırılmaz, render'la birlikte de çalıştırma.

## Hukuk ve etiket
Google üretilen seste sahiplik iddia etmiyor; seslerde SynthID filigranı var. Yapay zekâ sesi kullanılan videoda
Instagram ve TikTok'ta yapay zekâ etiketini açtır. İçeriği insan yapımı gibi sunma. Gerçek kişinin sesini klonlama.
