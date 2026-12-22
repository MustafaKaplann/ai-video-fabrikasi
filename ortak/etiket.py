# etiket.py — seslendirme metnindeki ses etiketleri (<sigh>, <whispering>, <short pause> ...).
# Etiketler Gemini'ye olduğu gibi gider; altyazı, kelime sayımı ve hizalamaya giden metinden ayıklanır.
import re
ETIKET = re.compile(r'<[^<>\n]{1,40}>')


def temizle(metin):
    return re.sub(r'[ \t]+', ' ', ETIKET.sub(' ', metin)).replace(' \n', '\n').strip()


def kelimeler(metin):
    return temizle(metin).split()
