# Çöp Adam Short — Rick's Clips Tarzı 3B Kodla Shorts Motoru & Agent Skilli

Video üreten yapay zeka veya ücretli herhangi bir servis kullanmadan, **%100 ücretsiz** ve **tamamen kodla** (Three.js 3B Cel-Shaded Toon Motoru + HyperFrames + Prosedürel SFX/BGM; ses AI Fabrika ses sisteminden) Rick's Clips tarzında 9:16 YouTube Shorts üretme projesi.

## Gereksinimler (Tamamı Ücretsiz — Windows / macOS / Linux)
1. **Node.js 22+** (`node -v`)
2. **FFmpeg** (`ffmpeg -version`)
3. [`uv`](https://docs.astral.sh/uv/) (`uvx`, kelime zamanları için `faster-whisper`'ı otomatik indirir)
4. Bir AI kodlama ajanı (Antigravity, Claude Code, Codex vb.) — `.agents/skills/cop-adam-short/SKILL.md` dosyasını otomatik tanır.

## Tek Komutla Kurulum

```bash
npm install
```

*(İlk render sırasında HyperFrames headless tarayıcı indirmediyse `npx hyperframes browser ensure` komutunu bir kez çalıştırabilirsin.)*

## Nasıl Kullanılır?

### 1. Ajanla Otomatik Üretim (Önerilen)
Bu klasörü ajanında aç ve sadece konunu söyle:
> *"Çöp adam short skilliyle bana 'uçak pencereleri neden yuvarlak?' konusunda 60 saniyelik bir short çıkar."*

Ajan otomatik olarak:
1. 5 perdeli Rick's Clips senaryosunu yazar,
2. Sesi AI Fabrika'dan alır (`py fabrika.py ses cop-adam <slug>`) ve 1–3 kelimelik altyazıları (`captions.js`) üretir,
3. Sahneye uygun SFX ve BGM oluşturur,
4. 3B toon karakterleri, ortamı, görsel esprileri ve 30 fps kamerayı kodlar,
5. Kareleri kontrol edip `1080×1920 @ 30fps`, `-14.0 LUFS` final MP4'ü çıkarır.

### 2. Ses
Bu motor ses üretmez. Ses AI Fabrika'nın ses sisteminden gelir: fabrikanın `ses-kutusu/` klasöründe tek ses ya da video dosyası varsa o kullanılır, boşsa ses Gemini ile üretilir. Fabrika kökünde:
```bash
py fabrika.py ses cop-adam benim-videom
```

## Klasör Yapısı

```text
.
├── .agents/skills/cop-adam-short/   # Taşınabilir Agent Skilli + ses hizalama/SFX/Mastering scriptleri
├── engine/                          # Yeniden kullanılabilir 3B Toon Çöp Adam Motoru (Three.js)
│   ├── toon.js                      # Cel-shading + siyah dış kontur + ışık presetleri
│   ├── stickman.js                  # 3B kukla rig, 10+ ifade, şapkalar, kıyafetler, morarma/buhar
│   ├── props.js                     # Oda, masa, kapı, kırmızı buton, saat, şalter panosu, anahtarlık
│   ├── camera.js                    # Sürekli 30 fps kamera koreografisi ve sarsıntı
│   ├── captions.js                  # Tek satır, beyaz + siyah konturlu Rick's Clips altyazı
│   └── director.js                  # Sahneler arası 0.4 sn cross-dissolve + HyperFrames köprüsü
├── projects/                        # Ürettiğin Short'lar buraya yazılır (depoda yok, ilk kullanımda oluşur)
└── referans/                        # Beğendiğin tarzdan 2–3 Short'u buraya kendin koy (depoda telifli video yok)
```

## Referans Videolar
Depo başka kanalların videolarını içermez. Taklit etmek istediğin tarzdan 2–3 Short'u `referans/` klasörüne koy ve ajana önce "bunları izle, tarzı çöz" de; sonra skill'le kendi konunu ver. Tarzı al, hikâyeyi ve dünyayı kendin kur.

## Lisans
Depodaki kod ve skill [MIT lisansı](LICENSE) altındadır: kopyalayabilir, değiştirebilir, kendi tarzına uyarlayabilir ve ticari işlerde kullanabilirsin. Tek şart, kodu (ya da büyük bir bölümünü) yeniden dağıtırken `LICENSE` dosyasındaki telif ve izin metnini korumandır.

Bu motorla ürettiğin videolar senindir; reklam geliri dahil ticari olarak yayımlayabilirsin. Videoda ya da açıklamada kaynak göstermek zorunlu değildir.

## Yazı tipi
`engine/fonts/NotoSans-Black.ttf` — SIL Open Font License 1.1 (`engine/fonts/OFL.txt`). Yazı tipi MIT kapsamında değildir, kendi lisansıyla dağıtılır.
