# İş akışı: istekten teslime

## 0. İsteği netleştir
Konu, stil, süre, dil, hesap. Ses: `ses-kutusu/`'nda tek ses ya da video dosyası varsa o, yoksa Gemini (sorma). Kadraj: para,
kurzgesagt, siluet ya da belgesel seçildiyse ve söylenmediyse "Dikey mi yapalım, yatay mı?" diye sor; yumurta ve cop-adam hep dikey. Söylenmeyeni içerikten çıkar; çıkmıyorsa tek
mesajda sor. Konu serbest bırakıldıysa kendin seç ve nedenini bir cümleyle söyle.

**Önce `py fabrika.py kutu`.** Kaydın klasörü ne yapılacağını söyler:
- `ses-kutusu/kendi-sesim/`: konu söylenmediyse **sor**; ses bu kayıttır.
- `ses-kutusu/viral/`: konu **sorma**, [kayittan-video.md](kayittan-video.md)'yi izle.
- İkisi de boş: konu kullanıcıdan, ses Gemini'den.

## 1. Metin
- **Kutudaki kaydın sesi kullanılacaksa metin kayıttan gelir:** yeni metin yazma, kaydı yazıya dök ([ses.md](ses.md) → "Kaynak seçimi").
- Motorun `SKILL.md` ve `STIL_KITABI.md`'sindeki metin kurallarını uygula (kelime sayısı, cümle uzunluğu, kanca).
- Türkçe anlatım yaklaşık 2,3–2,6 kelime/sn. 30 sn için ~70 kelime. Belgesel anlatımı daha ağırdır (~1,6-1,9): dikeyde ~45-50 kelime.
- Bilgi videosunda her olguyu kaynaktan doğrula. Kaynaklar çelişiyorsa metne kesin sayı koyma ya da "araştırmacılara göre"
  de. Olguları ve kaynakları hikâyenin `SCRIPT.md`'sine yaz.
- Metni yazınca kullanıcıya göster; büyük işte (uzun video, yeni tarz) onay al, kısa işte devam et.

## 2. Ses
Metne ses etiketlerini (`<short pause>`, `<breath>`, `<whispering>`…) ve kısa bir üslup ekle: [ses.md](ses.md) → "Mimik ve duygu".
`py fabrika.py ses <stil> <ad> --ses <ayar>`: ayrıntı [ses.md](ses.md). Ses gelince sahne zamanlarını **gerçek sese**
göre kur: yumurtada `W('kelime', n)` kelime saatleri, satır motorlarında satır süreleri, çöp adamda `captions.json`.

## 3. Sahneler
Motorun SKILL.md'sindeki API ile `story.js` / `scene.js`. Önce kahraman (ana karakter ve ana fikir okunuyor mu), sonra
dekor. Motorun örnek hikâyesi en iyi başvuru kaynağı.

## 4. Taslak ve kontrol
```bash
py fabrika.py render <stil> <ad> --taslak
py fabrika.py izle taslaklar/deneme/<stil>-<ad>.mp4
py fabrika.py olc  taslaklar/deneme/<stil>-<ad>.mp4
```
Ayrıntı: [kontrol.md](kontrol.md). Yalnız anlatımı bozan hataları düzelt; en fazla birkaç tur.

## 5. Final
`py fabrika.py render <stil> <ad> --hesap <hesap>` → `ciktilar/<hesap>/<stil>-<ad>.mp4`. Final dosyayı `olc` ile bir daha
ölç, `ffprobe` ile süre ve çözünürlüğe bak. Teslim mesajı için `AGENTS.md` → "Teslimde".
