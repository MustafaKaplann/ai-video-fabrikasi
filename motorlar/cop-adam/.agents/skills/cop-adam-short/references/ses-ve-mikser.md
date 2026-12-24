# Ses Bağlama, SFX/BGM ve -14 LUFS Mastering

## 1–2. Ses (yalnız AI Fabrika ses sistemi)
Bu motor ses üretmez. Ses fabrikadan gelir: `py fabrika.py ses cop-adam <slug>` (`ses-kutusu/`'nda tek ses ya da video dosyası varsa o, yoksa Gemini). Fabrika sesi şu betikle projeye bağlar:
```bash
node .agents/skills/cop-adam-short/scripts/ses-hizala.mjs \
  --project projects/<slug> \
  --custom-audio /yol/ses.wav \
  --script projects/<slug>/script.txt
```
* Ses dosyasına hafif EQ + kompresör + -1.5 dB limiter uygulanıp `assets/voice.mp3` olarak kaydedilir; hız ve esler değişmez.
* Kelime zamanları yerel `faster-whisper` ile ölçülür. Daha hassas ayar gerekirse `captions.js` içindeki `{ start, end, text }` zamanları elle ya da `npx hyperframes transcribe` ile düzeltilebilir.

## 3. Prosedürel SFX ve BGM (`scripts/audio-synth.mjs`)
İnternet veya telifli dosya gerektirmeden 48 kHz Stereo WAV ses efektleri ve sahne ruh haline göre değişen arka plan müziği üretir:

* **Hazır Stereo Foley, Ortam Yatağı & SFX isimleri (`--sfx all` veya virgülle):**
  * **Genel & Karikatür:** `pop`, `pin_pop`, `pin_pop_hi`, `button`, `switch`, `cha_ching`, `ding`, `clock_tick`, `steam`, `boom`, `clang`, `splash`, `door`
  * **Kamera & Fiziksel Foley (`cop-adam`):** `whip_pan`, `swish_short`, `ratchet`, `armor_lock`, `desk_slam`, `glasses_tap`, `footsteps`, `chalk_write`, `flak_burst`, `plane_pass`, `plane_dive`, `whoosh`
  * **Ortam Yatakları (Ambience Beds):** `amb_hangar`, `amb_storm`, `amb_warroom`
  * **Diğer Tarzlar:** `coin`, `level_up`, `error_buzz`, `gavel` (`roblox`); `block_place`, `block_break`, `pick_hit`, `xp_orb` (`minecraft`); `scroll_unroll`, `fuse_burn`, `cannon_boom`, `stone_crumble`, `hammer_anvil` (`tarih`); `parazit`, `gizem_vurgu`, `damla`, `amb_orman` (`gizemli-kasaba`)
* **Hazır BGM ruh halleri (`--moods`):**
  `curious` (meraklı hikâye), `happy` (rahat/zafer), `noir` (gerilim/karanlık), `action` (tempolu çatışma), `ottoman` / `epic` (`tarih`); `gizem`, `gerilim`, `komik`, `sus` (yalnız `gizemli-kasaba`)
* **Otomatik Voiceover Sidechain & Spektral Oyma:** `assets/voice.mp3` üretildikten sonra `--bgm-duration` çalıştırıldığında BGM konuşma sırasında `750–3000 Hz` bandını otomatik oyar ve cümle aralarındaki nefeslerde müziği doğalca yukarı kaldırır.

```bash
node .agents/skills/cop-adam-short/scripts/audio-synth.mjs \
  --project projects/<slug> \
  --sfx pop,button,whoosh,steam,switch \
  --bgm-duration 12 \
  --moods "0-4:curious,4-8:happy,8-12:noir"
```

## 4. `index.html` İçinde Ses Yerleşimi (HyperFrames Kontratı)
```html
<audio id="voiceover" class="clip" src="assets/voice.mp3" data-start="0" data-volume="1.0" data-track-index="1"></audio>
<audio id="bgm" class="clip" src="assets/bgm.wav" data-start="0" data-duration="12" data-volume="0.22" data-fade-out="0.4" data-track-index="2"></audio>
<audio id="sfx-btn" class="clip" src="assets/sfx-button.wav" data-start="1.2" data-volume="0.6" data-track-index="3"></audio>
```
* Her `<audio>` etiketinin benzersiz bir `id`'si olmak zorunda (`id` yoksa HyperFrames mikser sesi dahil etmez!).
* `crossorigin` özelliği kesinlikle eklenmez.

## 5. -14.0 LUFS Broadcast Mastering (`scripts/master.mjs`)
HyperFrames render bittikten sonra videoya dokunmadan (kayıpsız `-c:v copy`) sesleri tam Rick's Clips standardına (`-14.0 LUFS`, `-1.8 dBFS` True Peak, sıkı LRA) getirir:
```bash
node .agents/skills/cop-adam-short/scripts/master.mjs \
  projects/<slug>/out-raw.mp4 \
  projects/<slug>/final.mp4
```
