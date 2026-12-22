# mix.py : voice placement + an original score + sound effects, all synthesized with numpy (no samples, no noise beds).
#   python mix.py <story_dir>
# Reads <story>/audio/cues.json (written by `node render.mjs <story> --cues`: DUR, cues, lines),
#       <story>/voice/satir/<id>.wav and <story>/voice/satirlar.json (who speaks: kim),
#       <story>/audio/muzik.py (the story's score: build(L) -> music buffer), optional.
# Writes <story>/audio/{voice,music,sfx,mix}.wav.
# Loudness (measured on the reference, olcumler/README.md): -14.5 LUFS, LRA 2-3 LU, true peak about -3 dBTP,
# narration over ~90 % of the time, music under it all the time, the only quiet stretch at the chapter card (~10 dB down).
# Sound design: tonal sources only (oscillators, mallets, bells, sweeps); noise only for transients under 30 ms.
import sys, json, subprocess, pathlib, re, importlib.util
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1]).resolve(); AUD = story / 'audio'
cfg = json.load(open(AUD / 'cues.json', encoding='utf-8'))
DUR = cfg['DUR']; N = int(DUR * SR)
satir = {L['id']: L for L in json.load(open(story / 'voice' / 'satirlar.json', encoding='utf-8'))}
sesler = json.load(open(story / 'voice' / 'ses.json', encoding='utf-8')) if (story / 'voice' / 'ses.json').exists() else {}
rng = np.random.default_rng(11)

def load(p, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', str(p)] + (['-af', af] if af else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
def save(p, x):
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', str(p)], input=st.astype(np.float32).tobytes(), check=True)
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4); return np.fft.irfft(X * m, len(x))
def env(n, a, d):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4))
def put(buf, t, x, g=1.0):
    i = int(round(t * SR)); j = min(len(buf), i + len(x))
    if i < 0: x = x[-i:]; i = 0
    if i < len(buf) and j > i: buf[i:j] += x[:j - i] * g
def hz(n):  # 'D4' -> Hz
    m = re.match(r'([A-G])(b|#)?(-?\d)', n); k = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[m[1]] + {'b': -1, '#': 1, None: 0}[m[2]]
    return 440 * 2 ** ((k + 12 * (int(m[3]) + 1) - 69) / 12)
def sweep(f0, f1, dur, shape=1.0):
    n = int(dur * SR); k = (np.arange(n) / max(n - 1, 1)) ** shape; f = f0 * (f1 / f0) ** k
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def click(ms=6, lo=800, hi=6000, amp=.3):
    n = int(ms / 1000 * SR); x = rng.standard_normal(n) * np.exp(-np.arange(n) / (n / 4)); return band(np.pad(x, (0, 256)), lo, hi) * amp

# ------------------------------------------------------------------ instruments
def piano(f, dur=2.0, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(1, 7): x += np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * (1 / k ** 1.4) * np.exp(-t * (1.2 + k * .9))
    return x * env(n, .004, 9) * vel * .35
def bell(f, dur=2.5, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * r * t) * a * np.exp(-t * d) for r, a, d in [(1, 1, 1.6), (2.76, .35, 3.5), (5.4, .15, 7), (2, .2, 2.5)])
    return x * env(n, .002, 9) * vel * .22
def pad(fs, dur, amp=.06, bright=1200, att=1.2, rel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in fs:
        for d in (1, 1.0035, .9968): x += ((t * f * d) % 1 * 2 - 1)
    x = band(x, 60, bright) * amp / len(fs)
    return x * np.minimum(1, np.minimum(t / att, (dur - t) / rel)).clip(0, 1)
def pluck(f, dur=.9, bright=.5, amp=.5):
    # Karplus-Strong, vectorised per period block
    n = int(dur * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.empty(n); dec = .996 + bright * .003
    for s in range(0, n, p):
        e = min(n, s + p); out[s:e] = buf[:e - s]
        buf = .5 * (buf + np.roll(buf, -1)) * dec
    return band(out, 80, 5000) * env(n, .001, dur * .6) * amp
def synth(f, dur=.25, amp=.12, bright=2400):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sign(np.sin(2 * np.pi * f * t)) * .35 + np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.003 * t))
    return band(x, 90, bright) * env(n, .004, dur * .45) * amp
def sub(f, dur=1.0, amp=.35):
    n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, .01, dur * .5) * amp
def boom(dur=2.4, f0=58, f1=30, amp=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-t * 3)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .003, .9)
    return x * amp
def kick(amp=.5):
    n = int(.35 * SR); t = np.arange(n) / SR; f = 45 + 90 * np.exp(-t * 40); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) * amp
def woodblock(f=1250, amp=.25):
    n = int(.08 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.7 * t)) * np.exp(-t * 70) * amp

class Lib: pass
L = Lib()
for k, v in dict(SR=SR, DUR=DUR, N=N, put=put, hz=hz, piano=piano, bell=bell, pad=pad, pluck=pluck, synth=synth, sub=sub, boom=boom, kick=kick,
                 woodblock=woodblock, band=band, env=env, sweep=sweep, rng=rng).items(): setattr(L, k, v)

# ------------------------------------------------------------------ voice
voice = np.zeros(N); speech = np.zeros(N, bool)
PITCH = {'anlatici': None, **(sesler.get('perde', {}))}
for lid, t0 in cfg['lines']:
    p = story / 'voice' / 'satir' / f'{lid}.wav'
    kim = satir.get(lid, {}).get('kim', 'anlatici')
    pf = PITCH.get(kim) if not sesler.get('ayri_sesler') else None
    af = 'highpass=f=75,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2'
    if pf: af = f'rubberband=pitch={pf}:tempo=1.0,' + af
    x = load(p, af)
    x = x / (np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) + 1e-9) * .14 * (1.0 if kim == 'anlatici' else 1.08)
    put(voice, t0, x)
    i = int(t0 * SR); speech[i:i + len(x)] |= np.abs(np.convolve(np.abs(x), np.ones(2400) / 2400, 'same')) > .01

# ------------------------------------------------------------------ music (the story's score)
music = np.zeros(N)
mp = AUD / 'muzik.py'
if mp.exists():
    spec = importlib.util.spec_from_file_location('muzik', mp); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    music = mod.build(L, cfg)
# duck under speech: -4 dB, 80 ms attack, 300 ms release
duck = np.where(speech, 10 ** (-4 / 20), 1.0)
k = np.exp(-1 / (.3 * SR)); out = np.empty(N); y = 1.0
for i0 in range(0, N, 480):                      # block-wise smoothing (10 ms)
    target = duck[i0:i0 + 480].min(); y = target if target < y else y + (target - y) * (1 - k ** 480); out[i0:i0 + 480] = y
music *= out

# ------------------------------------------------------------------ effects
sfx = np.zeros(N)
def fx(c):
    k, t, d = c['k'], c['t'], c.get('dur', .6)
    if k == 'yazi':      # typed card: a pen tick per letter
        n = int(.012 * SR); put(sfx, t, click(4, 1500, 7000, .2)); put(sfx, t, np.sin(2 * np.pi * (2300 + rng.uniform(-200, 200)) * np.arange(n) / SR) * np.exp(-np.arange(n) / 90) * .05)
    elif k == 'tik': put(sfx, t, bell(hz('A6'), .8, .35))
    elif k == 'kart': put(sfx, t, sub(55, .5, .18))
    elif k == 'whip': x = sweep(900, 260, .32, .6) * env(int(.32 * SR), .05, .12); put(sfx, t, band(x, 150, 3000) * .16)
    elif k == 'dive': x = sweep(520, 70, .38, .7) * env(int(.38 * SR), .04, .16); put(sfx, t, x * .2)
    elif k == 'muhur': put(sfx, t, boom(.5, 75, 42, .55)); put(sfx, t, click(12, 200, 2500, .35))
    elif k == 'kagit':
        for j in range(3): put(sfx, t + j * .045 + rng.uniform(0, .01), click(18, 1800, 8000, .08))
    elif k == 'tebesir':
        for j in range(int(max(1, d * 10))): put(sfx, t + j * .1, click(8, 2500, 9000, .06))
    elif k == 'kalem':
        for j in range(int(max(1, d * 14))): put(sfx, t + j / 14 + rng.uniform(0, .02), click(10, 2500, 8000, .045))
    elif k == 'saat': put(sfx, t, woodblock(1250 if round(t) % 2 else 980, .22))
    elif k == 'kapi': x = np.sin(2 * np.pi * np.cumsum(90 + 50 * np.linspace(0, 1, int(.7 * SR)) ** 2 + 6 * np.sin(np.arange(int(.7 * SR)) / SR * 2 * np.pi * 23)) / SR); put(sfx, t, band(x * env(len(x), .05, .4), 80, 900) * .12)
    elif k == 'cam': put(sfx, t, bell(hz('E7') * rng.uniform(.98, 1.02), 1.2, .45))
    elif k == 'parilti':
        n = int(1.2 * SR); tt = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * hz(nn) * tt) for nn in ('D5', 'A5', 'D6', 'F#6')) / 4
        put(sfx, t, x * np.minimum(1, tt / .7) * np.exp(-np.maximum(0, tt - .7) * 4) * .1)
    elif k == 'sonme': put(sfx, t, sweep(660, 160, 1.1, .8) * env(int(1.1 * SR), .02, .5) * .12)
    elif k == 'kalabalik':
        n = int(d * SR); tt = np.arange(n) / SR; x = np.zeros(n)
        for j in range(9):
            f = rng.uniform(95, 210); ph = rng.uniform(0, 6)
            sy = .5 + .5 * np.sin(2 * np.pi * rng.uniform(2.5, 5.5) * tt + ph)
            x += ((tt * f) % 1 * 2 - 1) * sy ** 2
        x = band(x, 120, 900) / 9 * np.minimum(1, np.minimum(tt / .3, (d - tt) / .5)).clip(0, 1)
        put(sfx, t, x * .05 * c.get('g', 1))
    elif k == 'el': put(sfx, t, boom(.25, 120, 70, .25)); put(sfx, t, click(10, 400, 3000, .12))
    elif k == 'adim': put(sfx, t, boom(.2, 90, 60, .2))
    elif k == 'ruzgar':
        n = int(max(d, .8) * SR); tt = np.arange(n) / SR; x = pad([hz('D4'), hz('A4'), hz('E5')], n / SR, .5, 2500, att=.3, rel=.4)
        put(sfx, t, x * .15)
for c in cfg['cues']: fx(c)

# ------------------------------------------------------------------ mix + master
mix = voice + music + sfx
save(AUD / 'voice.wav', voice); save(AUD / 'music.wav', music); save(AUD / 'sfx.wav', sfx)
pre = AUD / 'premix.wav'; save(pre, mix)
# master: a gentle leveler (the reference's LRA is only 2-3 LU), then the quiet places put back (cfg 'quiet': [[a, b, dB]],
# e.g. the chapter card, ~10 dB down in the reference), then a 4x oversampled limiter (true peak) and a linear
# loudness normalisation to -14.5 LUFS, TP -3.
lev = AUD / 'leveled.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(pre), '-af', 'dynaudnorm=f=250:g=9:m=4:p=0.6', '-c:a', 'pcm_f32le', str(lev)], check=True)
quiet = cfg.get('quiet') or []
if quiet:
    x = load(lev); gdb = np.zeros(len(x)); tt = np.arange(len(x)) / SR
    for a, b, db in quiet: gdb += db * np.clip(np.minimum((tt - a) / .4, (b - tt) / .4), 0, 1)
    save(lev, x * 10 ** (gdb / 20))
pre = lev
lim = 'aresample=192000,alimiter=limit=0.66:attack=3:release=60:level=false,aresample=48000'
meas = subprocess.run(['ffmpeg', '-v', 'info', '-i', str(pre), '-af', lim + ',loudnorm=I=-14.5:TP=-3:LRA=7:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
js = json.loads(meas[meas.rindex('{'):meas.rindex('}') + 1])
ln = f"loudnorm=I=-14.5:TP=-3:LRA=7:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(pre), '-af', lim + ',' + ln + ',aresample=48000', '-c:a', 'pcm_s24le', str(AUD / 'mix.wav')], check=True)
chk = subprocess.run(['ffmpeg', '-v', 'info', '-i', str(AUD / 'mix.wav'), '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j2 = json.loads(chk[chk.rindex('{'):chk.rindex('}') + 1])
print(f"mix.wav  {DUR:.2f} s  I {j2['input_i']} LUFS  TP {j2['input_tp']}  LRA {j2['input_lra']}  speech {speech.mean() * 100:.0f} %")
