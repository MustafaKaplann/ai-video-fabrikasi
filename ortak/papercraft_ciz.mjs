// papercraft_ciz.mjs — papercraft sahnesini başlıksız Chrome'da kare kare çizip sessiz mp4 yazar (ortak/ek_motor.py çağırır).
//   node papercraft_ciz.mjs <sahne klasörü> <çıktı.mp4> <en> <boy> <fps> <kare sayısı>
// Sahnenin saati window.__papercraft kancasıyla ilerletilir, gerçek zamana bağlı değildir. Tarayıcı ve sunucu explainer motorundan gelir.
import { spawn } from 'node:child_process';
import { launchHeadlessBrowser } from '../motorlar/explainer/kaynak/core/render/browser.mjs';
import { startStaticServer } from '../motorlar/explainer/kaynak/core/render/server.mjs';
const [sahne, cikti, ...s] = process.argv.slice(2), [W, H, FPS, N] = s.map(Number);
const srv = await startStaticServer({ rootDir: sahne }), b = await launchHeadlessBrowser(), hatalar = [];
let kod = 0;
try {
  const pg = await b.newPage({ viewport: { width: W, height: H } });
  pg.on('pageerror', e => hatalar.push(String(e)));
  pg.on('response', r => { if (r.status() >= 400 && ['script', 'document'].includes(r.request().resourceType())) hatalar.push(`HTTP ${r.status()} ${r.url()}`); });
  await pg.goto(`${srv.baseUrl}/index.html?capture&size=${W}x${H}`);
  for (const son = Date.now() + 300000; !(await pg.evaluate(() => !!(window.__papercraft && window.__papercraft.ready)));) {
    if (hatalar.length) throw new Error('Sahne açılmadı:\n' + hatalar.join('\n'));
    if (Date.now() > son) throw new Error('Sahne 5 dakikada hazır olmadı (window.__papercraft.ready yok).');
    await new Promise(r => setTimeout(r, 200));
  }
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709', '-movflags', '+faststart', cikti], { stdio: ['pipe', 'inherit', 'inherit'] });
  const bitti = new Promise((ok, hata) => { ff.on('error', hata); ff.on('close', k => (k ? hata(new Error('ffmpeg çıkış ' + k)) : ok())); }); bitti.catch(() => {}); ff.stdin.on('error', () => {});
  // restart ile step(0) aynı çağrıda: arada sayfanın kendi saati ilerlemesin
  await pg.evaluate(() => { const P = window.__papercraft; P.restart(); P.step(0); });
  const t = Date.now();
  for (let i = 0; i < N; i++) {
    await pg.evaluate(f => { window.__papercraft.step(1 / f, f); }, FPS);
    if (!ff.stdin.write(await pg.screenshot({ type: 'jpeg', quality: 95 }))) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), bitti]);
    if (hatalar.length) throw new Error('Sahne hatası:\n' + hatalar.join('\n'));
    if ((i + 1) % 90 === 0) console.log(`${i + 1}/${N} kare, ${((i + 1) * 1000 / (Date.now() - t)).toFixed(1)} kare/sn`);
  }
  ff.stdin.end(); await bitti;
} catch (e) { console.error(e.message || e); kod = 1; }
await b.close(); await srv.close(); process.exit(kod);
