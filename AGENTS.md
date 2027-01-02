# AI Fabrika: ajan rehberi

Bu klasörde çalışan her yapay zekâ ajanı (Claude, Codex, Antigravity/Gemini, başka biri) önce bu dosyayı okur.
Burası sosyal medya ve YouTube videosu (Reels, Shorts, TikTok, uzun YouTube) üreten bir fabrika: **10 stil = 10 motor**, hepsi
`fabrika.py` ile aynı komutlarla çalışır. Kullanıcıyla Türkçe konuş.

## Gerekenler

- **Gemini API anahtarı (zorunlu, ücretsiz):** sesler Gemini ile üretilir, taslaklar Gemini'ye izletilir. Anahtar
  https://aistudio.google.com/apikey adresinden alınır. Kendi ses ya da video dosyasını `ses-kutusu/`'na koyan biri anahtarsız da
  video yapabilir, ama taslak izletme yine anahtar ister.
- Node.js 22+, Python 3.10+, ffmpeg, Google Chrome; yalnız çöp adam için `uv` (https://docs.astral.sh/uv/); yalnız cpp-3d için
  bir C++20 derleyicisi (clang++ ya da g++; `kontrol` yoksa nasıl kurulacağını yazar, kurmadan önce kullanıcıya sor).
- İlk kurulum: `py fabrika.py kur` (motor paketleri ve Python paketleri). macOS/Linux'ta `py` yerine `python3`.

## Gemini anahtarı yoksa (kullanıcıya böyle sun)

`py fabrika.py kontrol` "Gemini API anahtarı: yok" derse kullanıcıya iki yol söyle:
1. **Güvenli yol:** Windows'ta fabrika klasöründeki `Anahtar Gir.cmd` dosyasına çift tıklasın (ya da terminalde
   `py fabrika.py anahtar`). Anahtarı yapıştırır, ekranda görünmez; araç anahtarı dener ve fabrikanın `.env` dosyasına kaydeder.
2. **Kolay ama daha az güvenli yol:** Anahtarı sohbete yapıştırabilir. O zaman kaydet ve kullanıcıya şunu söyle: "Anahtar
   bu sohbetin kaydında kaldı; istersen AI Studio'dan yenisini alıp eskisini silebilirsin."
   Kaydetmek için anahtarı komut satırına argüman olarak yazma; standart girdiden ver:
   `py fabrika.py anahtar --yapistir` komutunu çalıştır ve anahtarı girdisine gönder (örn. `echo <anahtar> | py fabrika.py anahtar --yapistir`).

**Birden fazla anahtar:** Aynı komut her çalıştığında anahtarı listeye ekler. Araç sırayla kullanır: günlük kotası dolan,
geçersiz olan ya da hata veren anahtardan sıradakine kendisi geçer ve bunu yazar. `py fabrika.py anahtar --liste` sırayı ve
durumu gösterir, `--sil N` birini siler. Kota anahtara değil **Google projesine** bağlıdır: aynı projenin iki anahtarı aynı
kotayı paylaşır. Google'ın API koşulları kota sınırını dolanmayı yasaklar; ek kota için ücretli planı öner.

Anahtarı hiçbir zaman ekrana yazdırma, başka dosyaya kopyalama, kullanıcıya geri okuma.

## Kullanıcı sorarsa (kısa cevaplar)

- **"Kendi sesimi kullanabilir miyim?"** Evet. Ses dosyasını ya da içinde konuşma olan bir videoyu `ses-kutusu/kendi-sesim/`
  klasörüne koyması ve konuyu söylemesi yeter. Videonun yalnız sesi alınır, görüntüsü kullanılmaz; ses hızlandırılmaz. Videodaki müzik ve efektler
  konuşmadan ayrılmaz, birlikte gelir.
- **"Viral bir videodan video yapabilir misin?"** Evet, konu vermesine gerek yok; dosyayı `ses-kutusu/viral/`
  klasörüne koyması yeter. Klipte ne oluyorsa onu, kendi sesiyle canlandırırsın (küfür varsa ses kalır, yalnız altyazı yıldızlanır); hikâyeyi değiştirmezsin. "Benzerini yap" derse videoyu inceleyip özgün, komik bir senaryo yazarsın.
- **"Sesi hangi klasöre koyayım?"** Kendi seslendirmesi `kendi-sesim/` (konu sorulur), viral kayıt `viral/` (konu sorulmaz).
- **"Kutuda dosya varken Gemini sesi olur mu?"** Olur: `py fabrika.py ses ... --gemini` kutuyu yok sayar.
- **"Birden fazla Gemini anahtarı koyabilir miyim?"** Evet. `Anahtar Gir.cmd` (ya da `py fabrika.py anahtar`) her girilen
  anahtarı listeye ekler. Biri biterse ya da hata verirse araç sıradakine kendisi geçer.
- **"İkinci anahtar kotamı artırır mı?"** Aynı Google projesindense hayır, kota projeye bağlıdır.
- **"Karakterler ayrı seslerle konuşabilir mi?"** Çöp adamda evet: her karaktere sabit bir ses ve üslup verilir, seride hep aynı kalır ([rehber/ses.md](rehber/ses.md)).
- **"Anahtarlarım nerede duruyor?"** Yalnız bu bilgisayardaki `.env` dosyasında; depoya girmez.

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
| belgesel | `motorlar/belgesel/SKILL.md`, `motorlar/belgesel/STIL_KITABI.md` |
| cpp-3d, papercraft, explainer, pixelcore | `motorlar/<stil>/SKILL.md` ve onun söylediği `kaynak/` belgeleri |

Motorun `SKILL.md`'si o motorun kuralıdır. Bu dosya ile motorun kuralı çelişirse kullanıcının kuralları
(aşağıda) kazanır, sonra motorunki.

## Bir video, baştan sona

```bash
py fabrika.py kutu                               # ÖNCE: kutuda kayıt var mı, konu sorulacak mı
py fabrika.py yeni   <stil> <ad>                 # cop-adam: --tarz roblox|minecraft|tarih|gizemli-kasaba --sure 55
#   yumurta ve cop-adam hep dikey (sorma); diğer bütün stiller: --kadraj dikey|yatay  (kullanıcıya SOR)
#   explainer --ornek <stil adı>, cpp-3d --ornek <stil no>: sahne o örnekten başlar
#   -> metni ve hikâye/sahne kodunu motorun SKILL.md'sine göre yaz (olguları kaynaktan doğrula)
py fabrika.py ses    <stil> <ad> --ses tr-erkek  # ses-kutusu/'nda tek ses ya da video dosyası varsa o kullanılır, boşsa Gemini
py fabrika.py render <stil> <ad> --taslak        # yarım boy, hızlı -> taslaklar/<stil>-<ad>.mp4
py fabrika.py izle   taslaklar/<stil>-<ad>.mp4   # Gemini taslağı izler
py fabrika.py olc    taslaklar/<stil>-<ad>.mp4   # ses yüksekliği, yerelde
#   -> anlatımı bozan hataları düzelt, tekrar taslak
py fabrika.py render <stil> <ad>  # final -> ciktilar/<stil>-<ad>.mp4
```

Ayrıntı: [rehber/is-akisi.md](rehber/is-akisi.md) · Ses: [rehber/ses.md](rehber/ses.md) ·
Kontrol: [rehber/kontrol.md](rehber/kontrol.md) · Tuzaklar: [rehber/tuzaklar.md](rehber/tuzaklar.md) ·
Kayıttan / viral videodan video: [rehber/kayittan-video.md](rehber/kayittan-video.md) ·
Çöp adama yeni tarz: [rehber/yeni-tarz.md](rehber/yeni-tarz.md)

## Fabrikanın kuralları (değiştirme, esnetme)

- **10 stil = 10 motor.** Minecraft, Roblox, tarih ve gizemli-kasaba tarzları çöp adam motorunun içinde kalır, ayrı stil olmaz. Yeni tarzlar
  (örn. futbol) yalnız çöp adam motoruna eklenir, diğer motorlara dokunulmaz.
- **Klasör düzeni.** Taslaklar yalnız `taslaklar/` altında (kare doğrulamaları `taslaklar/_kareler/`), final videolar
  yalnız `ciktilar/` altında; ikisi hiç karışmaz, hesap klasörü açılmaz.
  **Her videonun tek kopyası olur:** `render` videoyu motor klasöründen taşır, motorun `out/` klasöründe ya da çöp
  adamın `projects/` klasöründe video bırakma, elle kopyalama. Aynı videodan iki dosya olmaz (yer kaplar). Hesap klasörü
  açma. Motorların `stories/`, `projects/` klasörleri yalnız üretim alanıdır.
- **Ses Gemini ile üretilir, ses-kutusu istisnası.** `ses-kutusu/` klasöründe **tek** ses ya da video dosyası varsa (videonun yalnız sesi ayrılır) video o sesle yapılır
  (`fabrika.py ses` onu kendisi alır, hikâyenin `voice/kaynak/`'ına taşır). Kutu boşsa ses Gemini ile üretilir. Birden fazla
  dosya varsa hangisi olduğunu kullanıcıya sor. Metni olmayan kayıtta önce konuşmayı yazıya dök: [rehber/ses.md](rehber/ses.md).
  Kullanıcının sesi hızlandırılmaz, yavaşlatılmaz; video sesin gerçek
  süresine göre kurulur.
- **Kaydın klasörü işi belirler.** İşe başlarken `py fabrika.py kutu` çalıştır:
  - `ses-kutusu/kendi-sesim/`: kullanıcının kendi sesi. Söylemediyse **konuyu sor**, sonra videoyu o sesle yap.
  - `ses-kutusu/viral/`: viral video ya da sesi. **Konu sorma**: kaydı incele, konuyu ondan çıkar, sesini canlandır.
    **Senaryoyu değiştirme:** olaylar, sıra ve son klipteki gibi kalır; kendi hikâyeni, tabelanı, ters köşeni ekleme. Sesi kesme,
    küfrü bipleme; küfrü yalnız altyazıda yıldızla (`O*****`). Yalnız "benzerini yap" denirse özgün, komik bir senaryo yaz: [rehber/kayittan-video.md](rehber/kayittan-video.md).
- **Ses canlı olur: mimik etiketleri ve üslup zorunlu.** Gemini'ye seslendirme metni verirken metnin içine ses etiketleri
  koy (`<short pause>`, `<breath>`, `<sigh>`, `<whispering>`, `<gasp>`, `<laugh>`…) ve kısa bir `--uslup` (ya da satır
  başına `"uslup"`) ver. Etiketsiz, üslupsuz düz okuma kabul edilmez. Ayrıntı ve etiket listesi: [rehber/ses.md](rehber/ses.md).
- **Çok sesli çöp adam.** Birden fazla karakter konuşacaksa `replikler.json` yazılır; seride karakterin sesi ve üslubu hep aynı kalır: [rehber/ses.md](rehber/ses.md).
- **Tek ses sistemi.** Motorların kendi ses araçları yok (Edge TTS, ElevenLabs, motor içi Gemini aracı kaldırıldı). Ses
  yalnız `fabrika.py ses` ile gelir; motor klasöründe ses üretmeye çalışma, yeni ses aracı ekleme.
- **cpp-3d, papercraft, explainer, pixelcore.** Konuşma yalnız fabrikanın sesiyle; müzik ve efekt bu motorlarınkiyle karışık, videoya uyan seçilir: [rehber/ses.md](rehber/ses.md).
  Sahneye ses üretmeden bakmak için `render <stil> <ad> --taslak --sure 5`. cpp-3d işlemciyle çizer ve yavaştır: önce kısa denemeyle hızı ölç.
- **Kadraj.** yumurta ve cop-adam yalnız dikeydir: soru sorma, üret. Diğer bütün stiller hem yatay hem dikey çıkar:
  bunlardan biri kullanılacaksa ve kullanıcı söylemediyse önce **"Dikey mi yapalım, yatay mı?"** diye sor.
- **Belgesel süresi.** Dikey belgesel **30 saniyeyi geçmez** (araç aşanı yapmaz; metni kısalt, sesi hızlandırma). Yatay belgesel
  uzun YouTube videosudur: 10-15 dakika. Uzun videoda metni kullanıcıya göster, onay almadan ses üretme.
- **Kalite çıtası: "izleyeni ekranda tutuyor mu".** Yalnız anlatımı bozan hataları düzelt (okunmayan ana mesaj, kadraj dışı
  karakter, anlaşılmayan espri). Küçük kesik yazı ya da hafif çakışma için düzeltme turu açma.
- **Video inceleme `fabrika.py izle` ile.** Taslağı kare kare ayırarak inceleme; Gemini'ye izletip dinlet. Video
  Google'a gönderilir: bunu kullanıcıya ilk kullanımda bir kez söyle. Bulguyu `fabrika.py kare` ile kendin doğrula.
  Ses yüksekliği yerelde `fabrika.py olc` ile ölçülür, Gemini'ye sorulmaz.

## Yasaklar (her motor için)

- **İzinsiz indirme yok.** `kur` ile kurulanı ve bilgisayarda hazır olanı kullan. Yeni model, araç ya da paket gerekiyorsa önce
  adını, boyutunu ve nedenini kullanıcıya söyle, izin al. Alt ajan çalıştırırsan ona da bunu yaz.
- Gerçek bir kişinin sesini klonlama; gerçek kişilerin yüzünü, kulüp/marka logolarını kullanma.
- Belli bir oyunun, kanalın ya da filmin görünümünü birebir kopyalama; türden esinlenen özgün görünüm kur.
- Uydurma olgu yazma. Bilgi videolarında her olguyu güvenilir kaynaktan doğrula, kaynakları hikâyenin `SCRIPT.md`'sine yaz.
- Anahtarları (`GEMINI_API_KEY`, `.env`) yazdırma, dosyaya kopyalama, kullanıcıya gösterme.
- Kullanıcının oluşturmadığın dosyalarını içine bakmadan silme; içinde onun haberi olmayan bir şey varsa önce sor.

## Teslimde kullanıcıya söylenecekler

Dosya yolu, süre, çözünürlük, ses yüksekliği (`olc`), neyin kontrol edildiği ve **neyin edilmediği** (örn. "taslağı
Gemini'ye izletmedim"). Yapay zekâ sesi kullanıldıysa Instagram ve TikTok'ta yapay zekâ etiketinin açılmasını hatırlat.
