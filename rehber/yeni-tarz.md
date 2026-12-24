# Çöp adam motoruna yeni tarz eklemek

Kural: yeni tarzlar **yalnız** `motorlar/cop-adam` içine eklenir; diğer dört motora dokunulmaz, AI Fabrika'ya yeni stil
olarak eklenmez.

## Bir tarz neden oluşur
Var olan tarzlar (roblox, minecraft, tarih, gizemli-kasaba) her biri yüzlerce, çoğu 2000–3000 satır: kodla çizilmiş karakterler, mekânlar ve eşyalar,
üstüne altyazı ritmi, müzik temposu ve bir kullanım belgesi. Hazır 3B model ya da görsel yok; her şey kodla çiziliyor.
Fotoğraf gerçekliği hedeflenmez.

## Dokunulacak yerler (roblox tarzının izi)

| Dosya | Ne eklenir |
|---|---|
| `engine/styles.js` | `STYLE_PRESETS`'e yeni kayıt: id, label, açıklama, renkler, geçiş, altyazı ayarları |
| `engine/<tarz>.js` | Karakterler ve dünya (örnek: `roblox.js`, ~1400 satır) |
| `engine/<tarz>-props.js` | Eşyalar ve set parçaları (örnek: `roblox-props.js`, ~800 satır) |
| `engine/director.js`, `engine/captions.js` | Tarzın yönetmen ve altyazı bağlantısı (roblox'un geçtiği yerlere bak) |
| `.agents/skills/cop-adam-short/scripts/new-short.mjs` | `VALID_STYLES`, arka plan rengi, etiket |
| `.agents/skills/cop-adam-short/scripts/ses-hizala.mjs` | Altyazı bölme ritmi (`chunkWordsToCaptions`) |
| `.agents/skills/cop-adam-short/scripts/audio-synth.mjs` | Müzik temposu (BPM) ve renk |
| `.agents/skills/cop-adam-short/references/<tarz>-motor-api.md` | Sahne yazanın kullanacağı API belgesi |
| `.agents/skills/cop-adam-short/SKILL.md` | Tarz listesine bir satır |
| `fabrika.py` → `COP_TARZLAR` | Yeni tarzın adı |

## Sıra
1. Kullanıcıdan tarif ya da örnek video al. Örnek varsa `py fabrika.py izle <video> --soru "..."` ile renk,
   kamera, kurgu temposu ve altyazıyı çıkar. Havayı yakala, birebir kopyalama; gerçek kişi, logo ve marka yok.
2. Tarz tarifini (renkler, karakter, mekân, altyazı, tempo) kullanıcıya kısaca göster, onay al.
3. Önce karakter ve tek bir mekân. Kısa bir deneme sahnesiyle `--taslak` render et, `izle` ile bak, kullanıcıya göster.
4. Sonra eşyalar, ikinci mekân, altyazı ve müzik ayarları.
5. Var olan tarzlar bozulmadı mı: kaptan projesini (`projects/hicbir-sey-yapmayan-kaptan`) taslak render et.
6. Kullanım belgesini (`references/<tarz>-motor-api.md`) yaz.
