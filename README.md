# 🎬 AI Video Fabrikası

**Yapay zekâ ajanına söyle, videoyu fabrika yapsın.** On animasyon stili, tek komut satırı, Gemini sesleri.
Konuyu sen verirsin; ajan senaryoyu yazar, sesi ürettirir, videoyu çizer, taslağı Gemini'ye izletip düzeltir.

| Stil | Ne yapar | Kadraj |
|---|---|---|
| 🥚 **yumurta** | Yumurta kafalı karakterlerle kısa bilgi videoları | dikey |
| 💸 **para** | Kâğıt kukla kartlarla para ve ekonomi hikâyeleri | dikey / yatay |
| 🔭 **kurzgesagt** | Düz vektör çizimlerle bilim anlatımı | dikey / yatay |
| 🌑 **siluet** | Silüet karakterlerle "ya şöyle olsaydı?" ve gerilim | dikey / yatay |
| ✏️ **cop-adam** | Çöp adam Shorts; içinde roblox, minecraft, tarih ve gizemli-kasaba tarzları | dikey |
| 🎞️ **belgesel** | Karanlık iş ve tarih belgeseli: 30 saniyelik Shorts ya da 10-15 dakikalık YouTube videosu | dikey / yatay |
| 📱 **explainer** | Uygulama ve ürün tanıtımı, anlatım videosu; 133 hazır görünüm | dikey / yatay |
| 🏡 **papercraft** | Katlanarak yükselen kâğıt maket dünya: ev, mahalle, şehir | dikey / yatay |
| 👾 **pixelcore** | Işıklı, katmanlı piksel sanatı; oyun havası | dikey / yatay |
| 💡 **cpp-3d** | C++ ile çizilen, sinema havasında 3B; 630 hazır görünüm | dikey / yatay |

## 🚀 Kurulum

**Gerekenler:** [Python 3.10+](https://www.python.org/downloads/), [Node.js 22+](https://nodejs.org/),
[ffmpeg](https://ffmpeg.org/download.html), [Google Chrome](https://www.google.com/chrome/), [Git](https://git-scm.com/downloads)
(çöp adam için ayrıca [uv](https://docs.astral.sh/uv/); cpp-3d için bir C++ derleyicisi, Windows'ta `winget install BrechtSanders.WinLibs.POSIX.UCRT`).

```bash
git clone https://github.com/MustafaKaplann/ai-video-fabrikasi.git AI-Fabrika
cd AI-Fabrika
py fabrika.py kur        # motor ve Python paketleri (macOS/Linux: python3)
py fabrika.py anahtar    # Gemini API anahtarını kaydeder
py fabrika.py kontrol    # her şey "tamam" mı?
```

🔑 **Gemini API anahtarı zorunlu ve ücretsiz:** [aistudio.google.com/apikey](https://aistudio.google.com/apikey).
Sesler Gemini ile üretilir, taslaklar Gemini'ye izletilir. Windows'ta `Anahtar Gir.cmd` dosyasına çift tıklamak da olur.
Anahtar yalnız senin bilgisayarındaki `.env` dosyasında durur, depoya girmez. Birden fazla anahtar ekleyebilirsin (komutu tekrar çalıştır); biri biterse ya da hata verirse araç sıradakine geçer. Kota Google projesine bağlıdır, aynı projenin anahtarları aynı kotayı paylaşır. Bütün anahtarlar bitince araç durur.

## 💬 Kullanım

Klasörü ajanında aç (Antigravity, Claude Code, Codex…) ve ne istediğini söyle:

> *"Siluet stiliyle 25 saniyelik, merak uyandıran dikey bir korku videosu yap."*
>
> *"Belgesel stiliyle elmasın neden pahalı olduğunu anlatan uzun bir YouTube videosu yap."*
>
> *"Yumurta stiliyle Pisa Kulesi hakkında 30 saniyelik bir Shorts yap."*

> *"Viral klasörüne bir video koydum, sesini çöp adamlarla canlandır."* ya da *"...buna benzer komik bir senaryo yaz."*

Ajan [`AGENTS.md`](AGENTS.md)'deki rehberi izler: senaryo → ses → taslak → Gemini incelemesi → düzeltme → final.

- 🎙️ **Kendi sesin:** ses dosyanı ya da bir videoyu `ses-kutusu/kendi-sesim/` klasörüne koy (videonun yalnız sesi alınır); ajan konuyu sorar, video o sesle yapılır, ses hızlandırılmaz. Kutu boşsa ses Gemini'den gelir.
- 🔥 **Viral videodan:** konu vermene gerek yok. Videoyu ya da sesini `ses-kutusu/viral/` klasörüne koy; ajan inceler, klipte ne oluyorsa onu kendi sesiyle canlandırır; hikâyeyi değiştirmez; küfür varsa ses kalır, yalnız altyazı yıldızlanır. İstersen benzer, özgün bir senaryo yazar.
- 🎭 **Çok sesli çöp adam:** her karakter kendi sesiyle konuşur, seri boyunca sesi aynı kalır.
- 📁 **Taslaklar** `taslaklar/`, **final videolar** `ciktilar/` klasörüne gider; her videonun tek kopyası olur.

<details>
<summary><b>Komutları elle çalıştırmak</b></summary>

```bash
py fabrika.py stiller                                   # motorlar ve tarzlar
py fabrika.py kutu                                      # ses kutusunda ne var
py fabrika.py sesler                                    # hazır sesler
py fabrika.py yeni   kurzgesagt kara-delik --kadraj dikey
py fabrika.py ses    kurzgesagt kara-delik --ses tr-kadin --uslup "merakli, akici"
py fabrika.py render kurzgesagt kara-delik --taslak     # final için --taslak'ı kaldır
py fabrika.py izle   taslaklar/kurzgesagt-kara-delik.mp4   # Gemini taslağı izler
py fabrika.py olc    taslaklar/kurzgesagt-kara-delik.mp4   # ses yüksekliği, yerelde
```

| Stil | Metin nereye yazılır |
|---|---|
| yumurta | `motorlar/yumurta/stories/<ad>/voice/script.txt` |
| para, kurzgesagt, siluet | `motorlar/<stil>/stories/<ad>/voice/satirlar.json` |
| cop-adam | `motorlar/cop-adam/projects/<ad>/script.txt`; çok sesli ise `replikler.json` |
| belgesel | `motorlar/belgesel/stories/<ad>/hikaye.json` (metin ve sahneler birlikte) |
| explainer, papercraft, pixelcore, cpp-3d | `motorlar/<stil>/stories/<ad>/hikaye.json`; sahne kodu `sahne/` altında |

Sesler: `tr-erkek`, `tr-kadin`, `en-kadin`, `en-erkek`; bütün Gemini sesleri [`gemini-sesleri.md`](gemini-sesleri.md).
Metne `<sigh>`, `<whispering>`, `<short pause>` gibi ses etiketleri yazılabilir: [`rehber/ses.md`](rehber/ses.md).
Her motorun kuralları kendi `SKILL.md` dosyasında, ayrıntılar [`rehber/`](rehber/) klasöründe.
</details>

## 🔄 Güncelleme

Ajana **"fabrikayı güncelle"** demen yeter, ya da:

```bash
py fabrika.py guncelle
```

GitHub'daki yeni sürüm kendi kopyana gelir. Hikâyelerin, videoların, ses kutun ve anahtarın olduğu gibi kalır.
Yeni sürüm çıktığında fabrika bunu komutların başında kendisi haber verir (günde en çok bir kez bakar).
ZIP olarak indirdiysen de çalışır: ilk `guncelle` kopyayı GitHub'a bağlar.
Eski bir kopyada "GitHub'a ulaşılamadı" derse (2 Ocak 2027 güncellemesi büyük, yaklaşık 65 MB) bir kez `git pull --rebase --autostash origin main` çalıştır.

## 📜 Lisans ve teşekkür

Motorlar MIT lisanslı açık kaynak projelerden alındı ve fabrikaya uyarlandı:
[kodlaciz/yumurta-stili](https://github.com/kodlaciz/yumurta-stili), [para-stili](https://github.com/kodlaciz/para-stili),
[kurzgesagt-stili](https://github.com/kodlaciz/kurzgesagt-stili), [siluet-stili](https://github.com/kodlaciz/siluet-stili),
[fornhere/cop-adam-short](https://github.com/fornhere/cop-adam-short),
[doorlessai/explainer-video](https://github.com/doorlessai/explainer-video), [xikhar/papercraft](https://github.com/xikhar/papercraft),
[xikhar/pixelcore](https://github.com/xikhar/pixelcore), [petergpt/cpp-3d-styles](https://github.com/petergpt/cpp-3d-styles). Her motorun lisansı kendi klasöründe.

⚠️ Yapay zekâ sesi kullanan videolarda Instagram ve TikTok'un yapay zekâ etiketini açmayı unutma.
