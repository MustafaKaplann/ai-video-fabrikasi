# mix.py : voice placement + an original score + sound effects, synthesized with numpy (no samples, no loops).
#   python mix.py <story_dir>          (run from engine/:  python audio/mix.py ../stories/durmuyorsun)
# Reads <story>/audio/cues.json (written by `node render.mjs <story> --cues`: DUR, cues, lines, shots) and the spoken
# lines <story>/voice/satir/<id>.wav. Writes <story>/audio/{voice,music,sfx,premix,mix}.wav.
#
# What the reference's sound measures (hooks of 4 films), and so what this file aims at:
#   loudness      -14.8 .. -16.2 LUFS integrated, loudness range 1.6 .. 2.9 LU (flat, no big swells), peaks -2.3 .. -3.1 dBTP
#   voice / bed   the music sits 11 .. 12 dB under the voice, and it does NOT come up when the voice pauses
#   bed spectrum  dark and warm: 80 % of the bed's energy is below 250 Hz, almost nothing above 2 kHz
#   music         minor key (E or G minor in three of four), a pulse near 100 or 130 bpm that comes and goes,
#                 6 .. 7 notes a second when it runs, bass between E1 and B2, new notes between 160 and 700 Hz
#   effects       small and soft; a low thump under the big moments; the title comes after about a second of no voice
import sys, json, subprocess, pathlib, re
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1]); AUD = story / 'audio'
cfg = json.load(open(AUD / 'cues.json', encoding='utf-8'))
DUR = cfg['DUR']; N = int(DUR * SR)
rng = np.random.default_rng(11)

def load(p, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', str(p)] + (['-af', af] if af else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
def save(p, x):
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(p)], input=st.astype(np.float32).tobytes(), check=True)
def band(x, lo, hi, order=4):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** order) / (1 + (f / hi) ** order); return np.fft.irfft(X * m, len(x))
def env(n, a, d):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4))
def put(buf, t, x, g=1.0, pan=0.0):                       # buf is stereo (N, 2); pan -1 .. 1
    i = int(t * SR); j = min(len(buf), i + len(x))
    if 0 <= i < len(buf) and j > i:
        buf[i:j, 0] += x[:j - i] * g * np.sqrt(.5 * (1 - pan)) * 1.414; buf[i:j, 1] += x[:j - i] * g * np.sqrt(.5 * (1 + pan)) * 1.414
def hz(n):                                                # 'D4' -> Hz
    m = re.match(r'([A-G])(b|#)?(-?\d)', n); k = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[m[1]] + {'b': -1, '#': 1, None: 0}[m[2]]
    return 440 * 2 ** ((k + 12 * (int(m[3]) + 1) - 69) / 12)
def noise(n): return rng.standard_normal(n)
def rms_db(x): return 20 * np.log10(max(1e-9, float(np.sqrt(np.mean(x ** 2)))))

# ------------------------------------------------------------------ instruments (all soft-edged: the bed is warm, not bright)
def mallet(f, dur=1.2, vel=1.0):                          # marimba-like: a sine with a quick 4th-harmonic knock
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 4.2) + .28 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 22) + .1 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 60)
    return x * np.minimum(1, t / .003) * vel * .3
def pluck(f, dur=.5, vel=1.0, bright=900):                # a soft synth pluck: saw through a low-pass that closes
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(1, 9): x += np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (3 + k * k * (500 / bright)))
    return x * np.minimum(1, t / .004) * np.exp(-t * 5) * vel * .22
def pad(fs, dur, amp=.06, bright=500, att=1.0, rel=1.0):   # detuned saws, heavily low-passed
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in fs:
        for d in (1, 1.004, .9965): x += ((t * f * d + rng.uniform()) % 1 * 2 - 1)
    x = band(x, 50, bright) * amp / len(fs)
    return x * np.clip(np.minimum(t / att, (dur - t) / rel), 0, 1)
def sub(f, dur, amp=.2, att=.03):                         # the floor: a pure low sine
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + .15 * np.sin(4 * np.pi * f * t)) * np.clip(np.minimum(t / att, (dur - t) / .25), 0, 1) * amp
def kick(amp=.5):
    n = int(.32 * SR); t = np.arange(n) / SR; f = 46 + 70 * np.exp(-t * 34)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) * np.minimum(1, t / .002) * amp
def shaker(amp=.05, dur=.07):
    n = int(dur * SR); return band(noise(n), 3500, 9000) * env(n, .004, dur * .3) * amp
def whoosh(dur=.5, lo=200, hi=1800, amp=.3, rev=False):   # air moving: band-passed noise whose centre slides
    n = int(dur * SR); t = np.arange(n) / SR; x = noise(n); out = np.zeros(n); seg = 2048
    for i in range(0, n, seg):
        c = lo * (hi / lo) ** (i / n if not rev else 1 - i / n); y = x[i:i + seg]
        out[i:i + seg] = band(y, c * .6, c * 1.5) if len(y) > 64 else 0
    return out * np.sin(np.pi * t / dur) ** 2 * amp
def bloop(f=420, amp=.3, up=True):                         # the pop of a label: a short sine that bends
    n = int(.11 * SR); t = np.arange(n) / SR; ff = f * (1 + (.6 if up else -.35) * (1 - np.exp(-t * 40)))
    return np.sin(2 * np.pi * np.cumsum(ff) / SR) * env(n, .002, .035) * amp
def thump(amp=.6, f0=72, f1=38):                           # the weight under a big number
    n = int(.9 * SR); t = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-t * 9)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .2 * band(noise(n), 60, 300) * np.exp(-t * 30)) * np.exp(-t * 4.5) * np.minimum(1, t / .004) * amp
def tick(f=1500, amp=.12): n = int(.03 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, .001, .006) * amp
def ding(f, dur=1.6, amp=.3):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 3) + .2 * np.sin(2 * np.pi * f * 3.02 * t) * np.exp(-t * 6)) * np.exp(-t * 2.6) * np.minimum(1, t / .003) * amp
def reverb(x, dec=1.6, mix=.22):
    n = int(dec * SR); out = np.zeros_like(x)
    for ch in range(2):
        ir = noise(n) * np.exp(-np.arange(n) / SR * 6.9 / dec); ir = band(ir, 150, 3500); ir /= np.sqrt((ir ** 2).sum())
        L = len(x) + n; F = 1 << (L - 1).bit_length(); y = np.fft.irfft(np.fft.rfft(x[:, ch], F) * np.fft.rfft(ir, F), F)[:len(x)]
        out[:, ch] = x[:, ch] * (1 - mix) + y * mix * 3
    return out

# ------------------------------------------------------------------ voice
voice = np.zeros((N, 2)); spans = []
for lid, t0 in cfg['lines']:
    w = load(story / 'voice' / 'satir' / f'{lid}.wav', 'highpass=f=70,lowpass=f=13000')
    w /= max(1e-6, np.sqrt(np.mean(w ** 2))) / .1
    put(voice, t0, w); spans.append((t0, t0 + len(w) / SR))

# ------------------------------------------------------------------ score
# One pulse runs under the whole film and gains a layer at every step outward (room -> planet -> orbit -> galaxy):
# the picture says "you are moving faster than you think", the music says it by never stopping.
BPM = cfg.get('bpm', 100); B = 60 / BPM
SH = {s['id']: (s['t0'], s['t1']) for s in cfg['shots']}
mus = np.zeros((N, 2))
PROG = [(['E3', 'G3', 'B3', 'D4'], 'E2'), (['C3', 'E3', 'G3', 'B3'], 'C2'), (['G3', 'B3', 'D4', 'F#4'], 'G1'), (['D3', 'F#3', 'A3', 'E4'], 'D2')]   # E minor:  Em7  Cmaj7  Gmaj7  Dadd9
def bar_at(t): return PROG[int(t / (4 * B)) % 4]
t_room1, t_planet, t_orbit, t_gal, t_card, t_helix, t_room2, t_title = [SH[k][0] for k in ('oda', 'dunya', 'yorunge', 'galaksi', 'sayac', 'sarmal', 'oda2', 'baslik')]
# pads and sub: one chord per bar for the whole film, voiced low
t = 0.0
while t < DUR:
    notes, bass = bar_at(t); d = min(4 * B, DUR - t)
    lvl = .05 if t < t_planet else .065 if t < t_card else .04 if t < t_helix else .065
    put(mus, t, pad([hz(n) for n in notes], d + .6, lvl * 1.5, 480 if t < t_planet else 700, .5, .8))
    quiet = t < t_planet or t_card <= t < t_helix
    put(mus, t, sub(hz(bass) / 2, d, .2 if quiet else .34)); put(mus, t, sub(hz(bass), d, .05 if quiet else .08))     # the weight sits an octave down, 33 .. 49 Hz
    t += 4 * B
# the pulse: low plucks on eighths, starting with the planet; sixteenths from the orbit on
t = np.ceil(t_planet / B) * B
while t < t_title:
    notes, bass = bar_at(t); step = B / 2 if t < t_orbit else B / 4
    if not (t_card <= t < t_helix):
        k = int(round(t / step))
        put(mus, t, pluck(hz(notes[[0, 2, 1, 3, 2, 1, 3, 2][k % 8]]), .4, .66 if t < t_orbit else .56, 900), 1, (-.35, .35)[k % 2])
        if abs(t / B - round(t / B)) < 1e-3 and t >= t_orbit: put(mus, t, kick(.34 if t < t_gal else .42))
        if t >= t_gal and k % 2: put(mus, t, shaker(.03))
    t += step
# the room: a few mallet notes over the pad, like a clock that is in no hurry
for i, n in enumerate(['B4', 'G4', 'E4', 'F#4', 'D4']): put(mus, .5 + i * B * 2, mallet(hz(n), 1.4, .5), 1, -.2 + .1 * i)
# the card: the counter is the instrument. A mallet line climbs with the number.
line6 = dict(cfg['lines'])['L06']; scale = ['E4', 'F#4', 'G4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'G5', 'A5', 'B5']
for i in range(int(4.35 / (B / 2))): put(mus, line6 + i * B / 2, mallet(hz(scale[min(len(scale) - 1, i * len(scale) // int(4.35 / (B / 2)))]), .7, .45), 1, (-.3, .3)[i % 2])
put(mus, t_card, pad([hz(n) for n in ['E3', 'B3', 'G4']], t_helix - t_card + .4, .04, 600, .6, .6))
# the title: the pulse stops, one warm chord and a short rising figure
for i, n in enumerate(['E4', 'G4', 'B4', 'E5', 'G5']): put(mus, t_title + .1 + i * B / 2, mallet(hz(n), 1.8, .55), 1, -.3 + .15 * i)
put(mus, t_title, pad([hz(n) for n in ['E2', 'B2', 'G3', 'B3', 'E4']], DUR - t_title + .2, .09, 700, .15, 1.2)); put(mus, t_title, sub(hz('E1'), DUR - t_title, .34, .2)); put(mus, t_title, sub(hz('E2'), DUR - t_title, .08, .2))
mus = reverb(mus, 1.8, .2)
for ch in range(2): mus[:, ch] = band(mus[:, ch], 28, 2600, 2)                # the bed stays dark: nothing bright competes with the voice

# ------------------------------------------------------------------ effects
sfx = np.zeros((N, 2))
for c in cfg['cues']:
    t0, s, g, pan = c['t'], c['s'], c.get('g', 1.0), c.get('pan', 0.0)
    if s == 'gecis': put(sfx, t0 - .32, whoosh(.62, 180, 1500, .32), g)                                   # one picture flows into the next
    elif s == 'kesme': put(sfx, t0 - .05, whoosh(.22, 400, 1800, .14), g); put(sfx, t0, thump(.3), g)
    elif s == 'etiket': put(sfx, t0, bloop(380 + 90 * c.get('n', 0), .26), g, pan)                        # a label pops in
    elif s == 'sayi': put(sfx, t0, thump(.62), g); put(sfx, t0, bloop(300, .3), g, pan); put(sfx, t0 + .05, ding(hz('A5'), 1.2, .09), g, pan)   # the number lands
    elif s == 'tik': put(sfx, t0, tick(1300 + 500 * c.get('n', 0), .09), g, pan)
    elif s == 'saat': put(sfx, t0, tick(900, .07), g, .25)                                                # the clock in the room
    elif s == 'bayrak': put(sfx, t0, ding(hz('D5'), 1.6, .26), g); put(sfx, t0 + .09, ding(hz('A5'), 1.6, .2), g); put(sfx, t0, thump(.4), g)
    elif s == 'baslik': put(sfx, t0, thump(.8, 80, 36), g); put(sfx, t0 - .35, whoosh(.5, 300, 2400, .25), g)
    elif s == 'harf': put(sfx, t0, tick(700 + 60 * c.get('n', 0), .06), g, pan)
    elif s == 'ucus': put(sfx, t0, whoosh(c.get('d', 1.2), 140, 900, .16), g)                             # something big passing
# the room has a floor of air, space has a lower one
amb = np.zeros((N, 2))
for (a, b), lo, hi, lvl in [(SH['oda'], 80, 500, .02), (SH['oda2'], 80, 500, .02), ((t_planet, t_card), 40, 160, .03), (SH['sarmal'], 40, 160, .03)]:
    n = int((b - a) * SR); x = band(noise(n + SR), lo, hi)[:n] * np.clip(np.minimum(np.arange(n) / (.3 * SR), (n - np.arange(n)) / (.3 * SR)), 0, 1) * lvl
    put(amb, a, x)

# ------------------------------------------------------------------ balance, sum, loudness
# The bed is set against the voice, then left alone: no ducking (in the reference the bed does not rise in the pauses).
m = np.zeros(N, bool)
for a, b in spans: m[int(a * SR):int(b * SR)] = True
v_db = rms_db(voice[m].mean(1)); bed = mus + sfx * .0
BED_UNDER = cfg.get('bed_under_db', 11.5)
gain = 10 ** ((v_db - BED_UNDER - rms_db((mus + amb)[~m].mean(1))) / 20)
music = (mus + amb) * gain; effects = sfx * gain * 1.25
pre = voice + music + effects
save(AUD / 'voice.wav', voice); save(AUD / 'music.wav', music); save(AUD / 'sfx.wav', effects); save(AUD / 'premix.wav', pre)
I, TP = cfg.get('lufs', -15), cfg.get('tp', -2.5)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(AUD / 'premix.wav'), '-af', f'loudnorm=I={I}:TP={TP}:LRA=7:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = f"loudnorm=I={I}:TP={TP}:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample=48000"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(AUD / 'premix.wav'), '-af', af, '-ar', '48000', str(AUD / 'mix.wav')], check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(AUD / 'mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
X = np.abs(np.fft.rfft(music[~m].mean(1))) ** 2; f = np.fft.rfftfreq(int((~m).sum()), 1 / SR)
print('mix', ' '.join(l.strip() for l in r.splitlines() if l.strip().startswith(('I:', 'LRA:', 'Peak:'))), '| bed gain', round(float(20 * np.log10(gain)), 1), 'dB',
      '| bed power under 250 Hz', round(float(100 * X[f < 250].sum() / X.sum()), 1), '% | bed centroid', round(float((X * f).sum() / X.sum())), 'Hz')
