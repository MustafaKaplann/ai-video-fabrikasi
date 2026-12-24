# Gizemli Kasaba Motoru API Kılavuzu (`--style gizemli-kasaba`)

El kamerasıyla çekilmiş gizem komedisi: ciddi bir belgeselci çocuk, tuhaf bir kasaba, hiçbir şeye şaşırmayan bir hala.
Tamamı 2B canvas ile kodla çizilir (`engine/gizemli-kasaba.js`, `engine/gizemli-kasaba-props.js`); 3B kullanmaz.

## 1. Tarzın kuralları
- **Mizah:** ciddi belgesel tonu → gündelik, saçma bir cevap → yaklaşık 1 saniye sessiz donma → (varsa) ilk şakaya dönüş.
- **Oyunculuk:** pozdan poza. Karakterin zamanını `adim(t)` ile saniyede 12 çizime yuvarla; kamera ve sis akıcı kalır.
- **İfadeyi göz kapağı taşır:** `kapak: 0` şok, `0.25` ciddi, `0.42+` bıkkın. Gerilimde `agiz: { dis: true }`.
- **Kurgu:** 2–4 saniyelik planlar, sert kesme, `parazit()` ile geçiş. Erime ve kararma yok.
- **Müzik espri anında susar** (`sus` ruh hâli).
- **Özgün kal:** var olan bir çizgi filmin adını, karakterini, kıyafet işaretini ya da logosunu kullanma.

## 2. Başlatma ve ses
```bash
py fabrika.py yeni cop-adam <ad> --tarz gizemli-kasaba --sure 15        # fabrika kökünde
py fabrika.py ses  cop-adam <ad> --ses Leda --uslup "..."                # voice.mp3 + captions.js + agiz.js
node .agents/skills/cop-adam-short/scripts/audio-synth.mjs --project projects/<ad> --sfx parazit,gizem_vurgu,damla,amb_orman,door --bgm-duration 15 --moods "0-9:gizem,9-15:sus"
```
- Müzik ruh hâlleri: `gizem`, `gerilim`, `komik`, `sus`. Efektler: `parazit`, `gizem_vurgu`, `damla`, `amb_orman` ve ortak kütüphane.
- `agiz.js`: sesin yüksekliğinden saniyede 12 ağız açıklığı. Harfe göre dudak şekli yok, yalnız aç-kapa.
- **Birden fazla konuşan:** her satırı `ortak/gemini_ses.py metin.txt satir.wav --ses <ses>` ile ayrı üret, ffmpeg ile tek dosyada
  sıraya diz, `py fabrika.py ses cop-adam <ad> --dosya tam.wav` ile bağla. Ağzı yalnız konuşan karaktere ver.
- Hazır listede Türkçe çocuk sesi yok. Tuna için denenen en ince ses `Leda`; yine de genç yetişkin gibi duyulabilir.
  Pervin Hala için `tr-kadin`.
- Efektler `index.html`'e `<audio class="clip" …>` olarak eklenir (`ses-ve-mikser.md`). Önerilen `data-volume`: müzik 0.5, ortam 0.5, parazit 0.35.

## 3. Karakterler (`gizemli-kasaba.js`)
`drawTuna(ctx, o)`, `drawPervin(ctx, o)`, `drawKasabali(ctx, { kisi, ... })`

| Seçenek | Anlamı |
|---|---|
| `x, y, olcek` | `y` ayak hizası. Tuna ölçek 1'de ~700 px, Pervin ~760 px. Boy planı 1.3–1.6, yakın plan 2.0–2.4 |
| `yon` | −1..1 yüzün döndüğü taraf |
| `bak: [x,y]`, `kapak`, `altKapak`, `bebek` | göz bebeği yönü (−1..1), kapak (0..1), bebek yarıçapı |
| `kas: [sol,sag]`, `kasAci` | kaş yüksekliği (−1..1) ve eğimi |
| `agiz` | `{ ac: 0..1, en, kivrim }` ya da `{ dis: true }` |
| `kafaX, kafaY, kafaEgim, asagi, egil, ez` | baş kayması/eğimi, aşağı bakma (0..1), gövde eğimi, ezilme (nefes ≈ ±0.006) |
| `kolSol, kolSag` | `{ x, y, aci, poz: 'yumruk'\|'acik', dirsek: [dx,dy] }`, ayağa göre. Verilmezse yanda sarkar, `null` ise çizilmez |
| `onEsya(ctx)` | göğsün önündeki eşya; kollar arkasında, eller önünde kalır |
| `elsiz` | elleri sahne kendisi çizer (`el()`), örn. kuyu kenarına tutunma |

**Yeni kişi:** `yeniKisi('tuna', { sacTip: 'daginik'|'kisa'|'yazma', ustTip: 'yagmurluk'|'hirka', fener, gozluk, biyik, boy, sac, ust, ustGolge, ustIsik, ... })`
sonucunu `drawKasabali(ctx, { kisi })` ile çiz. Renk anahtarları `KASABA` ve `KISILER` içinde.

**Yardımcılar:** `adim(t)`, `kare(t, a, b, ease)` (a→b arası 0..1, hafif taşmalı), `sekil()` (konturlu şekil),
`elYazisi(ctx, 'METİN', cx, y, boy)` (Türkçe büyük harf, rakam, `. : ? ! -`), `drawKarton(ctx, w, h, satirlar)`.
500 px genişlikte bir kartona boy 37 ile yaklaşık 12 harf sığar.

## 4. Mekânlar ve eşyalar (`gizemli-kasaba-props.js`)
Hepsi `elKamera(t, { x, y, zoom, egim, titreme })` sonucunu alır. Karakteri `katmandaCiz(ctx, kam, 1, () => ...)` içinde çiz.

| Fonksiyon | Ne çizer |
|---|---|
| `drawOrman(ctx, kam, t, { bulanik })` | sisli gündüz ormanı, ışık hüzmeleri |
| `drawGeceGolu(ctx, kam, t, { onde, iskele })` | ay ışığında göl; `onde(ctx)` suyla iskele arasına çizer |
| `drawKulubeIci(ctx, kam, t, { kapi, pencerede, gece })` | ahşap oda; `kapi` 0..1 açılır, `pencerede(ctx)` camın dışını çizer |
| `drawKuyu(ctx, x, y, s, { arka, kenar, isik })`, `drawKuyuIci(ctx, t, { goz, bak })` | kuyu; `arka` arkasındaki karakter, `kenar` taşa tutunan eller |
| `drawGolYaratigi(ctx, x, y, s, { cik, kapak, bak, t })` | sudan yükselen yaratık (`cik` 0..1) |
| `drawMasa`, `drawCay`, `drawIskele` | masa, ince belli çay bardağı, iskele |
| `sis`, `huzme`, `fenerIsigi`, `tonla(ctx, ciz, { renk, alfa })` | sis, ışık huzmesi, fener parlaması, karakteri gece rengine boyama |
| `kameraArayuzu(ctx, T, { karart })`, `parazit(ctx, T, guc)` | REC, pil, köşe çizgileri; bant paraziti. Her planda en son çizilir |

## 5. En küçük sahne
```js
import { ShortDirector } from './lib/engine/director.js';
import { createTarihShot } from './lib/engine/tarih.js';
import { drawTuna, adim } from './lib/engine/gizemli-kasaba.js';
import { drawOrman, elKamera, katmandaCiz, kameraArayuzu, parazit } from './lib/engine/gizemli-kasaba-props.js';
import { CAPTIONS } from './captions.js';
import { AGIZ } from './agiz.js';

const director = new ShortDirector({ style: 'gizemli-kasaba', captions: CAPTIONS });
director.addShot(createTarihShot({ start: 0, end: 4, draw: (ctx, t, T) => {
  const kam = elKamera(t, { zoom: 1.04 + t * 0.012 });
  drawOrman(ctx, kam, T);
  katmandaCiz(ctx, kam, 1, () => drawTuna(ctx, { x: 540, y: 1700, olcek: 1.6, kapak: 0.25, ez: Math.sin(adim(t) * 2.6) * 0.006, agiz: { ac: AGIZ[Math.floor(T * 12)] ?? 0, en: 40 } }));
  kameraArayuzu(ctx, T); parazit(ctx, T, t < 0.15 ? 1 : 0);
} }));
director.mount('main');
```

## 6. Kontrol
- Altyazı `%81.5` hizasında; yüzü ve kartonu `y < 1480` içinde tut.
- Kuyu, masa gibi eşyalarda karakterin önde mi arkada mı durduğuna bak: gövde eşyanın içinde görünmemeli.
- Son bakışı en az 1,5 saniye tut, sonra parazitle kes.
- Hızlı kare: proje klasöründe `npx hyperframes snapshot --at 1.2,3.5,7`. Motor dosyası değişince `new-short.mjs <ad>` ile projeye kopyala.
