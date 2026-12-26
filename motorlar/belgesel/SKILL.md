---
name: belgesel
description: Karanlık iş ve tarih belgeseli stilinde video üretir (kızıl gökyüzü, dev nesneler, silüetler, kuklacı eli, sayaç, grafik, belge, bölüm kartı). Dikeyde en çok 30 saniyelik Shorts, yatayda 10-15 dakikalık YouTube videosu. Konu verilince metin ve planlar tek dosyaya (hikaye.json) yazılır, sahne kodu gerekmez.
---

# belgesel

Her şey kodla çizilir (three.js), müzik ve efektler kodla üretilir; hazır görsel, ses ya da model yoktur. Stilin kuralları
[STIL_KITABI.md](STIL_KITABI.md) içinde: metni yazmadan önce baştan sona oku.

## İki format (kural)

| | dikey | yatay |
|---|---|---|
| Yer | Shorts, Reels, TikTok | YouTube uzun video |
| Boy | 1080×1920 | 1920×1080 |
| Süre | **en çok 30 saniye.** Araç aşan videoyu yapmaz | 10-15 dakika (dışında kalırsa uyarır) |
| Metin (Türkçe) | ~45-50 kelime, 6-8 plan | ~1100-1700 kelime, 100-170 plan, 4-6 bölüm |
| Bölüm kartı | yok | her bölümde |

Hangisi olacağı söylenmediyse kullanıcıya sor: "Dikey mi yapalım, yatay mı?" Süre aşılırsa **metni kısalt**, sesi hızlandırma.

## Akış

```bash
py fabrika.py yeni   belgesel <ad> --kadraj dikey|yatay    # sablon/<kadraj>.json'dan hikaye.json açar
#  stories/<ad>/hikaye.json: metin ve planlar. Olguları ve kaynakları stories/<ad>/SCRIPT.md'ye yaz.
py fabrika.py ses    belgesel <ad>                          # ses + kelime saatleri -> voice/zaman.json
py fabrika.py render belgesel <ad> --taslak                 # yarım boy
py fabrika.py izle   <render'ın yazdığı taslak yolu>
py fabrika.py render belgesel <ad>                          # final
```

- **Ses parça parça gelir** (~130 kelime, bölüm kartında bölünür). Kota biterse aynı komutu sonra yeniden çalıştır: hazır
  parçalar tekrar okutulmaz. Bir cümleyi değiştirince yalnız o parça yenilenir.
- **Render de parça parça** ve kaldığı yerden sürer. Bir planı değiştirince yalnız onun parçası yeniden çekilir.
- Uzun videoda önce metni kullanıcıya göster, onay al. Sonra ilk bölümü (hook + 1. bölüm) taslak yap, beğenilince gerisini yaz.

## hikaye.json

```json
{ "baslik": "…", "palet": "kizil", "uslup": "tok, net, normal konuşma sesiyle; ciddi; akıcı orta tempo",
  "planlar": [
    { "tip": "masa", "metin": "Çünkü 1924 yılında şirketler Cenevre'de buluştu.", "ust": "1924", "yazi": "Cenevre",
      "an": { "ust": "1924", "yazi": "Cenevre'de" } },
    { "tip": "bolum", "baslik": "Bölümün adı", "sure": 7 } ] }
```

- `metin`: anlatıcının o planda söylediği söz. Ses etiketleri (`<short pause>`, `<breath>`) buraya yazılır
  ve zorunludur ([rehber/ses.md](../../rehber/ses.md)). `metin` yoksa plan sessizdir, `sure` ister.
- **Fısıltı istisnadır.** Anlatıcı normal, tok sesle konuşur. `<whispering>` yalnız gerçekten sır ya da tehdit taşıyan tek bir
  sözde: dikeyde en çok 1, yatayda her 300 kelimede en çok 1. Üsluba "fısıltı", "alçak sesli" yazma: bütün metin fısıldanır.
  Araç ikisini de ses üretmeden durdurur.
- `an`: ekrandaki şeyin hangi kelimede çıkacağı. Değer metindeki kelimedir (`"Cenevre'de"`), aynı kelime ikinci kez geçiyorsa
  `"kelime#2"`, ya da planın başından saniye (`1.5`). Yazılmazsa araç makul bir an seçer.
- `anlar`: liste isteyen tiplerde (kukla, yazi, cetvel) aynı işin sıralı hâli.
- Her planda isteğe bağlı: `palet` (`kizil`, `altin`, `zehir`, `buz`, `mor`; değişince sonraki planlarda da sürer),
  `gecis` (`dal`, `flas`, `siyah`), `muzik` (`gerilim`, `karanlik`, `sakin`, `umut`), `ayna`, `tohum` (arka planın çeşidi).

### Plan tipleri

| tip | Ne gösterir | Alanlar |
|---|---|---|
| `anit` | Dev nesne, yanan gökyüzü, fabrika silüeti | `nesne`, `yazi` |
| `sayac` | Sayan dev rakam | `deger`, `bas`, `on` (`"$"`), `son` (`" milyar"`), `alt`, `yil: true`, `nesne`, `sonme: true` |
| `masa` | Loş masada kızıl silüetler | `ust` (yıl), `yazi` (yer) |
| `kukla` | Kuklacının eli, iplerde kelimeler | `sozler` (en çok 3), `anlar` |
| `ova` | Sırtı dönük adam, yanan ova | `yazi`, `nesne`, `kablo: false`, `sonme`, `an.patlama` |
| `gece` | Karanlıkta tek ev, akan yıl | `yil: [baş, son]`, `nesne`, `an.isik`, `an.yil` |
| `bolum` | Bölüm kartı (sessiz, 7 sn) | `baslik`, `sure` |
| `alinti` | Kelime kelime yanan alıntı | `soz`, `kisi` |
| `belge` | Kâğıt belge, çizilen satır | `ust`, `baslik`, `satirlar`, `vurgu` (0 = başlık), `damga` |
| `grafik` | Sütun ya da çizgi | `veri: [{ad, deger}]`, `baslik`, `on`, `birim`, `vurgu` (0'dan), `tur: "cizgi"` |
| `cetvel` | Kayan yıl cetveli | `olaylar: [{yil, ad}]`, `anlar` |
| `karsi` | Karşı karşıya iki profil | `sol`, `sag`, `orta` |
| `yazi` | Vuruş kelimeleri | `satirlar`, `anlar`, `nesne` |
| `kalabalik` | Kalabalığın üstünde parlayan nesne | `nesne`, `yazi` |

`nesne`: `ampul`, `kure`, `sikke`, `elmas`, `varil`, `tac`, `simsek`, `kilit`, `bina`, `telefon`, `goz`, `ucak`, `terazi`;
`{"harf": "₺"}` (sikke) ya da konuya özel `{"yol": "M…"}` (100×100 kutuda SVG yolu, düz silüet). Marka logosu çizme.

Hepsini gör: `cd engine && node render.mjs _vitrin --stills=4,9,14,19 --name=bak.jpg` (dikey için `--kadraj=dikey`).
Bitmiş örnek: `stories/ampul-karteli` (dikey).

### Hazır tipler yetmezse
`hikaye.json`'a `"ozel": true` yaz, `stories/<ad>/ozel.js` içinde `export const TIPLER = { benimTipim: { isaret(p, c) {}, kur(p) {
return { scene, cam, kare(t) { return {}; } }; } } }` ver. Örnek için `engine/src/planlar.js`'teki en yakın tipi kopyala. `kare(t)`
yalnız `t`'ye bağlı olmalı (`Math.random`, birikimli durum yok). Yerleşim `p.D` (dikey mi) ile kurulur.

## Kurallar

- Plan ortalama 3-6 sn. 11 sn'yi geçeni ses aracı uyarır: ikiye böl. Aynı tipi art arda kullanma; uzun videoda aynı tip
  tekrar gelince `tohum`, `ayna`, `nesne`, `palet` değişsin.
- Yazı kısa: ekranda anahtar kelime ya da rakam. Anlatımın tamamı yazılmaz.
- Olgular en az iki kaynaktan. `belge` ve `alinti` planında yalnız gerçek ve kaynaklı metin; gazete adı ve alıntı uydurma.
- Gerçek kişi yüzü çizilmez; kişi silüet ve isimle anlatılır.
- Belli bir kanalı, cümlelerini ya da görüntülerini kopyalama; tür dilini kullan.

## Dosyalar

`engine/src/planlar.js` plan tipleri · `nesneler.js` kahraman nesneler · `parcalar.js` gök, ateş, duman, el, silüet, yazı ·
`akis.js` zaman, geçiş, işaretler · `post.js` renk ve film görünümü · `engine/audio/mix.py` müzik, efekt, miks ·
`engine/cek.py` parçalı çekim · `sablon/` boş başlangıçlar · ses: `ortak/plan_ses.py`.

Süre (RTX 3060 dizüstü): 29 sn dikey taslak ~45 sn. Final süresi plana göre değişir; `kukla`, `ova`, `bolum` en ağırları.
12 dakikalık yatay final için kabaca bir saat ayır (plan başına ölçümden hesap, tam uzunlukta denenmedi).
