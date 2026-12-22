# AI Fabrika: ajan rehberi

Bu klasörde çalışan her yapay zekâ ajanı (Claude, Codex, Antigravity/Gemini, başka biri) önce bu dosyayı okur.
Burası kısa sosyal medya videosu (Reels, Shorts, TikTok, YouTube) üreten bir fabrika: **5 stil = 5 motor**, hepsi
`fabrika.py` ile aynı komutlarla çalışır. Kullanıcıyla Türkçe konuş.

## Gerekenler

- **Gemini API anahtarı (zorunlu, ücretsiz):** sesler Gemini ile üretilir, taslaklar Gemini'ye izletilir. Anahtar
  https://aistudio.google.com/apikey adresinden alınır. Kendi ses dosyasını `ses-kutusu/`'na koyan biri anahtarsız da
  video yapabilir, ama taslak izletme yine anahtar ister.
- Node.js 18+, Python 3.10+, ffmpeg, Google Chrome; yalnız çöp adam için `uv` (https://docs.astral.sh/uv/).
- İlk kurulum: `py fabrika.py kur` (motor paketleri ve Python paketleri). macOS/Linux'ta `py` yerine `python3`.

## Gemini anahtarı yoksa (kullanıcıya böyle sun)

`py fabrika.py kontrol` "Gemini API anahtarı: yok" derse kullanıcıya iki yol söyle:
1. **Güvenli yol:** Windows'ta fabrika klasöründeki `Anahtar Gir.cmd` dosyasına çift tıklasın (ya da terminalde
   `py fabrika.py anahtar`). Anahtarı yapıştırır, ekranda görünmez; araç anahtarı dener ve fabrikanın `.env` dosyasına kaydeder.
2. **Kolay ama daha az güvenli yol:** Anahtarı sohbete yapıştırabilir. O zaman kaydet ve kullanıcıya şunu söyle: "Anahtar
   bu sohbetin kaydında kaldı; istersen AI Studio'dan yenisini alıp eskisini silebilirsin."
   Kaydetmek için anahtarı komut satırına argüman olarak yazma; standart girdiden ver:
   `py fabrika.py anahtar --yapistir` komutunu çalıştır ve anahtarı girdisine gönder (örn. `echo <anahtar> | py fabrika.py anahtar --yapistir`).
Anahtarı hiçbir zaman ekrana yazdırma, başka dosyaya kopyalama, kullanıcıya geri okuma.

## Fabrikayı güncelle
Kullanıcı **"fabrikayı güncelle"** (ya da "fabrika güncel mi", "yeni sürüm var mı") derse: `py fabrika.py guncelle`
(yalnız bakmak için `--kontrol`). GitHub'daki değişiklikleri bu kopyaya alır; hikâyeler, `taslaklar/`, `ciktilar/`,
`ses-kutusu/` ve `.env` depoda olmadığı için dokunulmaz. Çıktıyı kullanıcıya kısaca aktar; "Paket listesi değişti" derse
`py fabrika.py kur` çalıştır. Çakışma çıkarsa hiçbir şey değişmez: çakışan dosyaları kullanıcıya göster, kendi başına silme.
Bir komutun başında `[fabrika] GitHub'da N yeni değişiklik var` satırı görürsen kullanıcıya söyle ve güncellemeyi öner.

## İlk 3 adım

1. `py fabrika.py kontrol`: araçlar, paketler ve Gemini anahtarı hazır mı? Eksik varsa yukarıdaki adımlarla tamamla.
2. İşin stilini seç ([rehber/stiller.md](rehber/stiller.md)). Kullanıcı söylemediyse ve içerikten çıkmıyorsa sor.
3. O motorun kendi kural dosyasını **baştan sona** oku. Hikâye kodunu yazmadan önce bu şart:

| Stil | Okunacak dosyalar |
|---|---|
| yumurta | `motorlar/yumurta/SKILL.md`, `motorlar/yumurta/STIL_KITABI.md` |
| para | `motorlar/para/SKILL.md`, `motorlar/para/STIL_KITABI.md` |
| kurzgesagt | `motorlar/kurzgesagt/SKILL.md`, `motorlar/kurzgesagt/STIL_KITABI.md` |
| siluet | `motorlar/siluet/SKILL.md`, `motorlar/siluet/STIL_KITABI.md` |
| cop-adam | `motorlar/cop-adam/.agents/skills/cop-adam-short/SKILL.md` ve tarzın `references/<tarz>-motor-api.md` dosyası |

Motorun `SKILL.md`'si o motorun kuralıdır. Bu dosya ile motorun kuralı çelişirse kullanıcının kuralları
(aşağıda) kazanır, sonra motorunki.

## Bir video, baştan sona

```bash
py fabrika.py yeni   <stil> <ad>                 # cop-adam: --tarz roblox|minecraft|tarih --sure 55
#   para, kurzgesagt, siluet: --kadraj dikey|yatay  (kullanıcıya SOR; yumurta ve cop-adam hep dikey, sorma)
#   -> metni ve hikâye/sahne kodunu motorun SKILL.md'sine göre yaz (olguları kaynaktan doğrula)
py fabrika.py ses    <stil> <ad> --ses tr-erkek  # ses-kutusu/'nda tek ses dosyası varsa o kullanılır, boşsa Gemini
py fabrika.py render <stil> <ad> --taslak        # yarım boy, hızlı -> taslaklar/<hesap>/<stil>-<ad>.mp4
py fabrika.py izle   taslaklar/deneme/<stil>-<ad>.mp4   # Gemini taslağı izler
py fabrika.py olc    taslaklar/deneme/<stil>-<ad>.mp4   # ses yüksekliği, yerelde
#   -> anlatımı bozan hataları düzelt, tekrar taslak
py fabrika.py render <stil> <ad> --hesap <hesap>  # final -> ciktilar/<hesap>/<stil>-<ad>.mp4
```

Ayrıntı: [rehber/is-akisi.md](rehber/is-akisi.md) · Ses: [rehber/ses.md](rehber/ses.md) ·
Kontrol: [rehber/kontrol.md](rehber/kontrol.md) · Tuzaklar: [rehber/tuzaklar.md](rehber/tuzaklar.md) ·
Çöp adama yeni tarz: [rehber/yeni-tarz.md](rehber/yeni-tarz.md)

## Fabrikanın kuralları (değiştirme, esnetme)

- **5 stil = 5 motor.** Minecraft, Roblox ve tarih tarzları çöp adam motorunun içinde kalır, ayrı stil olmaz. Yeni tarzlar
  (örn. futbol) yalnız çöp adam motoruna eklenir, diğer motorlara dokunulmaz.
- **Klasör düzeni.** Taslaklar yalnız `taslaklar/<hesap>/` altında (kare doğrulamaları `taslaklar/_kareler/`), final videolar
  yalnız `ciktilar/<hesap>/` altında; ikisi hiç karışmaz, her hesap ayrı klasörde.
  **Her videonun tek kopyası olur:** `render` videoyu motor klasöründen taşır, motorun `out/` klasöründe ya da çöp
  adamın `projects/` klasöründe video bırakma, elle kopyalama. Aynı videodan iki dosya olmaz (yer kaplar). Aynı hesap için ikinci klasör
  açma. Hesap belli değilse `deneme` kullan. Motorların `stories/`, `projects/` klasörleri yalnız üretim alanıdır.
- **Ses Gemini ile üretilir, ses-kutusu istisnası.** `ses-kutusu/` klasöründe **tek** ses dosyası varsa video o sesle yapılır
  (`fabrika.py ses` onu kendisi alır, hikâyenin `voice/kaynak/`'ına taşır). Kutu boşsa ses Gemini ile üretilir. Birden fazla
  ses dosyası varsa hangisi olduğunu kullanıcıya sor. Kullanıcının sesi hızlandırılmaz, yavaşlatılmaz; video sesin gerçek
  süresine göre kurulur.
- **Ses canlı olur: mimik etiketleri ve üslup zorunlu.** Gemini'ye seslendirme metni verirken metnin içine ses etiketleri
  koy (`<short pause>`, `<breath>`, `<sigh>`, `<whispering>`, `<gasp>`, `<laugh>`…) ve kısa bir `--uslup` (ya da satır
  başına `"uslup"`) ver. Etiketsiz, üslupsuz düz okuma kabul edilmez. Ayrıntı ve etiket listesi: [rehber/ses.md](rehber/ses.md).
- **Tek ses sistemi.** Motorların kendi ses araçları yok (Edge TTS, ElevenLabs, motor içi Gemini aracı kaldırıldı). Ses
  yalnız `fabrika.py ses` ile gelir; motor klasöründe ses üretmeye çalışma, yeni ses aracı ekleme.
- **Kadraj.** yumurta ve cop-adam yalnız dikeydir: soru sorma, üret. para, kurzgesagt ve siluet hem yatay hem dikey çıkar:
  bunlardan biri kullanılacaksa ve kullanıcı söylemediyse önce **"Dikey mi yapalım, yatay mı?"** diye sor.
- **Kalite çıtası: "izleyeni ekranda tutuyor mu".** Yalnız anlatımı bozan hataları düzelt (okunmayan ana mesaj, kadraj dışı
  karakter, anlaşılmayan espri). Küçük kesik yazı ya da hafif çakışma için düzeltme turu açma.
- **Video inceleme `fabrika.py izle` ile.** Taslağı kare kare ayırarak inceleme; Gemini'ye izletip dinlet. Video
  Google'a gönderilir: bunu kullanıcıya ilk kullanımda bir kez söyle. Bulguyu `fabrika.py kare` ile kendin doğrula.
  Ses yüksekliği yerelde `fabrika.py olc` ile ölçülür, Gemini'ye sorulmaz.

## Yasaklar (her motor için)

- Gerçek bir kişinin sesini klonlama; gerçek kişilerin yüzünü, kulüp/marka logolarını kullanma.
- Belli bir oyunun, kanalın ya da filmin görünümünü birebir kopyalama; türden esinlenen özgün görünüm kur.
- Uydurma olgu yazma. Bilgi videolarında her olguyu güvenilir kaynaktan doğrula, kaynakları hikâyenin `SCRIPT.md`'sine yaz.
- Anahtarları (`GEMINI_API_KEY`, `.env`) yazdırma, dosyaya kopyalama, kullanıcıya gösterme.
- Kullanıcının oluşturmadığın dosyalarını içine bakmadan silme; içinde onun haberi olmayan bir şey varsa önce sor.

## Teslimde kullanıcıya söylenecekler

Dosya yolu, süre, çözünürlük, ses yüksekliği (`olc`), neyin kontrol edildiği ve **neyin edilmediği** (örn. "taslağı
Gemini'ye izletmedim"). Yapay zekâ sesi kullanıldıysa Instagram ve TikTok'ta yapay zekâ etiketinin açılmasını hatırlat.
