# muzik.py : the sound of Yansıma, run by engine/audio/mix.py with its helpers (piano, bell, pad, boom, whoosh, put, band,
# env, noise, reverb, hz, click, blip, thud). Fills mus, sfx, amb. Everything is synthesized; no samples.
# A detuned music-box lullaby while you brush, a high tremolo when the reflection lags, a low pulse under the card,
# a heartbeat that speeds up under the close-up, a screech on the grin, dead silence when the bulb dies, a low boom on the title.

def detuned_box(t0, notes, step, amp=.55):
    for i, n in enumerate(notes):
        f = hz(n) * (1 + .012 * np.sin(i * 1.7))                         # a music box slightly out of tune
        put(mus, t0 + i * step, bell(f, 2.0, amp))
def tremolo(t0, dur, fs, amp=.03, rate=11):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for f in fs:
        for d in (1, 1.004, .996): x += np.sin(2 * np.pi * f * d * tt)
    x *= (.55 + .45 * np.sin(2 * np.pi * rate * tt)) * np.minimum(1, np.minimum(tt / .5, (dur - tt) / .4)).clip(0, 1)
    put(mus, t0, x * amp / len(fs))
def heartbeat(t0, t1, bpm0, bpm1, amp=.7):
    t = t0
    while t < t1:
        k = (t - t0) / max(1e-3, t1 - t0); bpm = bpm0 + (bpm1 - bpm0) * k
        for dt, g in ((0, 1), (.16, .65)):
            n = int(.18 * SR); tt = np.arange(n) / SR
            put(sfx, t + dt, np.sin(2 * np.pi * (52 + 30 * np.exp(-tt * 30)) * tt) * env(n, .004, .06) * amp * g)
        t += 60 / bpm

# ------------------------------------------------------------------ score
put(mus, 0, pad([hz('D2'), hz('A2'), hz('D3')], 10.6, .055, 480))
put(mus, 0, pad([hz('Eb3')], 10.6, .02, 700))                               # a minor second rubbing against the drone
detuned_box(.35, ['A4', 'F4', 'D5', 'C#5', 'A4', 'F4', 'E4', 'D4'], .5)
detuned_box(4.4, ['A4', 'F4'], .5, .4)                                       # the lullaby stops mid-phrase when you raise your hand
tremolo(6.25, 4.3, [hz('D6'), hz('Eb6'), hz('A5')], .035)                    # the lag: a high, sour tremolo
# the card: a low pulse, one note a beat, then a dissonant hit on "1 SN"
put(mus, 10.55, pad([hz('D2'), hz('Ab2')], 5.95, .06, 420))
for i in range(int(5.1 / .62)): put(mus, 10.7 + i * .62, piano(hz('D2'), .5, .55))
# the close-up: a cluster that rises until the bulb dies, then nothing
put(mus, 16.45, pad([hz('D3'), hz('Eb3'), hz('A3')], 3.9, .045, 900))
tremolo(18.05, 2.25, [hz('D5'), hz('Eb5'), hz('Ab5')], .04, 14)
# the title: slow descending bells over a low drone
put(mus, 21.05, pad([hz('D2'), hz('A2'), hz('F3')], 4.0, .06, 600))
detuned_box(21.55, ['D5', 'C#5', 'A4', 'F4', 'D4'], .58, .45)
mus = reverb(mus, 2.6, .35)
mus[int(20.3 * SR):int(20.7 * SR)] = 0                                     # the bulb is dead: silence

# ------------------------------------------------------------------ sfx
for c in cfg['cues']:
    t0, s, g = c['t'], c['s'], c.get('g', 1.0)
    if s == 'brush':                                                         # scrubbing: short bursts of filtered noise
        t = t0
        while t < t0 + g:
            n = int(.11 * SR); put(sfx, t, band(noise(n), 2500, 9000) * env(n, .01, .05) * .07); t += .14
    elif s == 'drip':
        n = int(.25 * SR); tt = np.arange(n) / SR; f = 900 + 1400 * np.exp(-tt * 45)
        put(sfx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .04) * .18)
    elif s == 'cut': put(sfx, t0 - .1, whoosh(.3, 600, 2400, .08))
    elif s == 'whoosh': put(sfx, t0 - .35, whoosh(.8, 250, 3200, .3))
    elif s == 'cloth': put(sfx, t0, band(noise(int(.3 * SR)), 300, 2500) * env(int(.3 * SR), .05, .1) * .08)
    elif s == 'lag':                                                         # the reflection moves: a low creak
        n = int(1.1 * SR); tt = np.arange(n) / SR; f = 70 + 25 * np.sin(tt * 7)
        put(sfx, t0, band(((np.cumsum(f) / SR) % 1 * 2 - 1) * (1 + .4 * noise(n)), 120, 1800) * env(n, .2, .5) * .1)
    elif s == 'tick': put(sfx, t0, blip(1800, .06, .12))
    elif s == 'hit':
        put(sfx, t0, boom(1.8, 75, 34, .6)); put(sfx, t0, band(noise(int(.3 * SR)), 900, 8000) * env(int(.3 * SR), .001, .05) * .3)
        put(sfx, t0, piano(hz('D3'), 1.6, .8) + piano(hz('Ab3'), 1.6, .7) + piano(hz('D4'), 1.6, .5))
    elif s == 'heart': heartbeat(t0 + .1, t0 + g, 72, 128)
    elif s == 'screech':                                                     # the grin: a thin bowed screech, rising
        n = int(.9 * SR); tt = np.arange(n) / SR; f = 1900 + 500 * tt
        x = sum(np.sin(2 * np.pi * np.cumsum(f * d) / SR) for d in (1, 1.013, .987)) * (1 + .3 * np.sin(2 * np.pi * 23 * tt))
        put(sfx, t0, band(x, 800, 7000) * env(n, .25, .5) * .05)
    elif s == 'off': put(sfx, t0, click(.35)); put(sfx, t0 + .01, thud(.25))
    elif s == 'on': put(sfx, t0, click(.3))
    elif s == 'flick': put(sfx, t0, click(.12))
    elif s == 'boom':
        rs = int(.9 * SR); put(sfx, t0 - .9, band(noise(rs), 1200, 8000) * np.linspace(0, 1, rs) ** 3 * .18)
        put(sfx, t0, boom(3.2, 55, 26, .85))
    elif s == 'dar':                                                         # the bars close: the style's low swell
        n = int(1.6 * SR); tt = np.arange(n) / SR; f = 44 + 28 * np.exp(-tt * 2.5); ph = 2 * np.pi * np.cumsum(f) / SR
        e = np.minimum(1, tt / .14) * np.exp(-tt / .55)
        put(sfx, t0 - .08, (np.sin(ph) * .52 + np.sin(2 * ph) * .18 + band(noise(n), 60, 320) * .25) * e)
    elif s == 'ac': put(sfx, t0, whoosh(.4, 500, 2600, .06))

# ------------------------------------------------------------------ ambience: the bulb's hum (it follows the flicker) and room tone
tt = np.arange(N) / SR
hum = (np.sin(2 * np.pi * 100 * tt) * .6 + np.sin(2 * np.pi * 200 * tt) * .3 + band(noise(N), 3000, 8000) * .3) * .012
gate = np.ones(N)
for a, b in [(10.55, 16.45)]: gate[int(a * SR):int(b * SR)] = 0                     # no bulb on the card
gate[int(20.3 * SR):int(20.7 * SR)] = 0
k = int(.04 * SR); gate = np.convolve(gate, np.ones(k) / k, mode='same')
amb += hum * gate + band(noise(N), 50, 300) * .02 * gate
