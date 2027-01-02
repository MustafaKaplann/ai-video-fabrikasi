// Windows'ta standart çıktı metin kipinde açılır ve 0x0A baytlarını değiştirir; ham kareler bozulmasın diye ikili kipe alınır.
// ortak/ek_motor.py bunu film.cpp'den önce kendisi ekler.
#pragma once
#ifdef _WIN32
#include <cstdio>
#include <fcntl.h>
#include <io.h>
namespace { const int fabrika_ikili = _setmode(_fileno(stdout), _O_BINARY); }
#endif
