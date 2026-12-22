# muzik.py : the score of "Laleden yapay zekâya" (original, synthesized; read by engine/audio/mix.py).
# Measured on the reference: music under the narration all the time, tempo changing by section (86-139 bpm),
# the only quiet place at the chapter card. Our score: D minor. A lute-like pluck for 1637, a synth pulse for today,
# and the same four-note motif (D-F-A-G) in both eras (the film's rhyme: same light, same tune).
import numpy as np

def build(L, cfg):
    N, SR, put, hz = L.N, L.SR, L.put, L.hz
    # v6 (AI Studio voice): the score is written on the old 86.6 s timeline below; every note goes through the film's
    # time map (../zaman.js, old time of each new frame), so hits stay on their cuts where the film now plays slower.
    import re, json, pathlib
    zj = (pathlib.Path(__file__).resolve().parent.parent / 'zaman.js').read_text(encoding='utf-8')
    OLD_AT = np.array(json.loads(re.search(r'OLD_AT = (\[.*?\]);', zj).group(1))); NEW_AT = np.arange(len(OLD_AT)) / 30
    _put = put
    put = lambda buf, t, x, g=1.0: _put(buf, float(np.interp(t, OLD_AT, NEW_AT)), x, g)
    m = np.zeros(N)
    MOTIF = ['D4', 'F4', 'A4', 'G4']
    CH = {'Am': ['A2', 'C3', 'E3'], 'Dm': ['D3', 'F3', 'A3'], 'Bb': ['Bb2', 'D3', 'F3'], 'F': ['F3', 'A3', 'C4'], 'C': ['C3', 'E3', 'G3'], 'Gm': ['G2', 'Bb2', 'D3'], 'A': ['A2', 'C#3', 'E3']}
    ROOT = {'Am': 'A1', 'Dm': 'D2', 'Bb': 'Bb1', 'F': 'F2', 'C': 'C2', 'Gm': 'G1', 'A': 'A1'}

    def lute(t0, t1, bpm, prog, amp=.22, motif_every=2):
        beat = 60 / bpm; bar = beat * 4; t = t0; i = 0
        while t < t1 - .05:
            ch = prog[i % len(prog)]; notes = CH[ch]
            put(m, t, L.pad([hz(n) for n in notes], min(bar, t1 - t) + .3, .035, 900, att=.4, rel=.4))
            put(m, t, L.sub(hz(ROOT[ch]) * 2, min(bar, t1 - t), .1))
            for k in range(8):                          # eighth-note arpeggio
                tt = t + k * beat / 2
                if tt >= t1 - .05: break
                n = notes[[0, 1, 2, 1, 0, 2, 1, 2][k]]
                f = hz(n) * 2
                put(m, tt, L.pluck(f, .7, .45, amp * (1.0 if k % 2 == 0 else .7)))
            if i % motif_every == 1:                    # the motif on top, every other bar
                for k, n in enumerate(MOTIF):
                    tt = t + k * beat
                    if tt < t1 - .1: put(m, tt, L.pluck(hz(n) * 2, .9, .7, amp * .9))
            t += bar; i += 1

    def pulse(t0, t1, bpm, prog, amp=.1, kick=True, motif=True):
        beat = 60 / bpm; bar = beat * 4; t = t0; i = 0
        while t < t1 - .05:
            ch = prog[i % len(prog)]; notes = CH[ch]
            put(m, t, L.pad([hz(n) for n in notes], min(bar, t1 - t) + .3, .04, 1600, att=.3, rel=.4))
            for k in range(16):
                tt = t + k * beat / 4
                if tt >= t1 - .03: break
                n = notes[k % 3]; put(m, tt, L.synth(hz(n) * 4, .18, amp * (1 if k % 4 == 0 else .55)))
                if k % 4 == 0: put(m, tt, L.sub(hz(ROOT[ch]), beat * .9, .16))
                if kick and k % 8 == 0: put(m, tt, L.kick(.32))
            if motif and i % 2 == 1:
                for k, n in enumerate(MOTIF):
                    tt = t + k * beat
                    if tt < t1 - .1: put(m, tt, L.synth(hz(n) * 2, .45, amp * 1.2, 3200))
            t += bar; i += 1

    # 0 - 17.5  1637: a low note at the cut, then the lute (96 bpm)
    put(m, 0.0, L.boom(2.4, 58, 30, .5))
    lute(0.3, 17.5, 96, ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A'])
    # 17.5 - 19.1 the dome: lute thins to a held chord, glow swell
    put(m, 17.5, L.pad([hz('D3'), hz('A3'), hz('D4')], 2.0, .05, 1400, att=.6, rel=.5))
    # 19.45 - 20.8 today: the same motif on a synth pulse (104 bpm)
    pulse(19.45, 20.8, 104, ['Dm'], .1, kick=True, motif=False)
    for k, n in enumerate(MOTIF): put(m, 19.45 + k * .3, L.synth(hz(n) * 2, .5, .14, 3200))
    # 20.8 card 2: a hit, then only a pad under the typing
    put(m, 20.8, L.boom(2.0, 62, 32, .55)); put(m, 20.8, L.pad([hz('D2'), hz('A2'), hz('F3')], 2.4, .05, 900, att=.05, rel=.8))
    # 23.1 - 29.65 the skit: light pluck at 112 bpm, softer; the investor's answer gets the synth echo
    lute(23.1, 28.2, 112, ['Dm', 'C', 'Bb', 'A'], .21, motif_every=99)
    pulse(28.2, 29.65, 112, ['Dm'], .1, kick=False, motif=False)
    for k, n in enumerate(MOTIF): put(m, 28.2 + k * .27, L.synth(hz(n) * 2, .4, .1, 3000))
    # 29.65 - 35.05 the map: piano arpeggios (96 bpm)
    beat = 60 / 96; t = 29.65; i = 0
    for ch in ['Dm', 'Bb', 'F', 'C', 'Dm']:
        notes = CH[ch]
        put(m, t, L.pad([hz(n) for n in notes], 60 / 96 * 4 + .3, .03, 1000, att=.3, rel=.3))
        for k in range(8):
            tt = t + k * beat / 2
            if tt < 35.0: put(m, tt, L.piano(hz(notes[[0, 1, 2, 1, 0, 2, 1, 2][k]]) * 2, 1.4, .5))
        t += beat * 4
        if t >= 35.0: break
    # 35.05 card 3: hit + pad
    put(m, 35.05, L.boom(2.0, 60, 31, .45)); put(m, 35.05, L.pad([hz('G2'), hz('D3'), hz('Bb3')], 2.5, .05, 900, att=.05, rel=.8))
    # 37.5 - 43.35 canal 3D -> data center: the pulse builds (104 bpm)
    pulse(37.5, 39.55, 104, ['Gm', 'Bb'], .07, kick=False, motif=False)
    pulse(39.55, 43.35, 104, ['F', 'A'], .1, kick=True, motif=True)
    # 43.35 - 46.4 almanac: tension, a tick-tock in the music
    put(m, 43.35, L.pad([hz('D2'), hz('A2'), hz('D3'), hz('Eb3')], 3.2, .05, 700, att=.2, rel=.6))
    for k in range(6): put(m, 43.45 + k * .5, L.woodblock(1400 if k % 2 == 0 else 1050, .08))
    # 46.4 - 48.0 auction: a low drone that dies; after 48.0 only the clock (cues)
    put(m, 46.4, L.pad([hz('D2'), hz('A2'), hz('F3')], 3.0, .08, 600, att=.1, rel=1.2))
    put(m, 49.3, L.pad([hz('D2'), hz('A2')], 2.2, .045, 420, att=.4, rel=.6))   # the silence is never dead: a low drone under the clock
    # 51.4 chapter card: one note (the reference's only quiet place sits here)
    put(m, 51.4, L.piano(hz('D3'), 2.2, 1.0)); put(m, 51.4, L.bell(hz('D5'), 2.2, .5)); put(m, 51.4, L.pad([hz('D2'), hz('A2')], 2.2, .04, 500, att=.05, rel=.8))

    # ================= v5 chapter 1 (53.6 - 86.6): daylight. The same motif turns MAJOR in the sun (F-A-C-Bb),
    # goes minor again at the virus card, warms in the afternoon, thins out in winter and comes home to D at the wind.
    MAJ = ['F4', 'A4', 'C5', 'Bb4']
    def chirp(t, f=3400, k=1.0):                       # a tonal bird chirp (two short up-sweeps), no noise
        for j, (a, b, d) in enumerate([(f, f * 1.28, .06), (f * 1.05, f * 1.4, .05)]):
            n = int(d * L.SR); x = L.sweep(a, b, d, .7) * L.env(n, .004, d * .5) * .025 * k
            put(m, t + j * .09, x)
    # 53.6 day opens: a bright chord + bell, the lute in F major (92 bpm)
    put(m, 53.6, L.piano(hz('F3'), 3.0, .8)); put(m, 53.6, L.piano(hz('C4'), 3.0, .6)); put(m, 53.6, L.bell(hz('F5'), 2.6, .5))
    lute(53.75, 62.2, 92, ['F', 'C', 'Dm', 'Bb'], .19, motif_every=2)
    for k, n in enumerate(MAJ): put(m, 56.35 + k * 60 / 92, L.piano(hz(n) * 2, 1.6, .45))      # the motif, major, on piano
    for k in range(5): put(m, 58.4 + k * .3, L.bell(hz(['C6', 'F6', 'A6', 'C7', 'F6'][k]), 1.4, .28))   # tulips open: sparkles
    for t in [54.3, 55.1, 57.2, 59.0, 60.6, 64.6, 65.7]: chirp(t, 3200 + (t * 97 % 700), .9)
    # 62.25 card "Sebebi: bir virüs.": the minor comes back
    put(m, 62.25, L.boom(1.8, 60, 31, .35)); put(m, 62.25, L.pad([hz('D2'), hz('A2'), hz('F3')], 2.1, .05, 900, att=.05, rel=.7))
    # 64.15 Clusius puzzled: the lute again, thinner, D minor / Bb
    lute(64.15, 66.4, 92, ['Dm', 'Bb'], .15, motif_every=99)
    # 66.4 - 71.0 golden afternoon + the painter: warm piano arpeggios (96 bpm), motif on the lute
    beat = 60 / 96; t = 66.4
    for ch in ['Bb', 'F', 'C', 'F']:
        notes = CH[ch]; put(m, t, L.pad([hz(n) for n in notes], beat * 4 + .3, .032, 1100, att=.3, rel=.3))
        for k in range(8):
            tt = t + k * beat / 2
            if tt < 70.95: put(m, tt, L.piano(hz(notes[[0, 1, 2, 1, 0, 2, 1, 2][k]]) * 2, 1.3, .42))
        t += beat * 4
        if t >= 70.95: break
    for k, n in enumerate(MAJ): put(m, 68.9 + k * beat, L.pluck(hz(n) * 2, .9, .7, .17))
    # 71.0 - 74.75 the flowers go, winter: no beat, a cool pad, a few high piano notes like snow
    put(m, 71.0, L.pad([hz('D3'), hz('A3'), hz('E4')], 2.0, .045, 1600, att=.2, rel=.8))
    put(m, 72.75, L.pad([hz('A2'), hz('E3'), hz('C4')], 2.2, .045, 900, att=.3, rel=.6))
    for k, (tt, n) in enumerate([(71.1, 'A5'), (71.9, 'F5'), (72.8, 'E5'), (73.5, 'D5'), (74.2, 'C5')]): put(m, tt, L.piano(hz(n), 1.6, .32))
    # 74.75 the doorstep: a held Gm, two low notes
    put(m, 74.75, L.pad([hz('G2'), hz('D3'), hz('Bb3')], 1.8, .04, 700, att=.2, rel=.5)); put(m, 74.8, L.piano(hz('G2'), 1.6, .5)); put(m, 75.6, L.piano(hz('D3'), 1.0, .4))
    # 76.4 card "Gördüğü: bir resim."
    put(m, 76.4, L.boom(1.8, 62, 32, .4)); put(m, 76.4, L.pad([hz('Bb1'), hz('F2'), hz('D3')], 2.0, .05, 900, att=.05, rel=.7))
    # 78.3 - 83.0 the tulip book, then the street at dusk: the lute comes back with a soft drum, building (104 bpm)
    lute(78.3, 80.2, 104, ['F', 'Dm'], .19, motif_every=2)
    lute(80.2, 83.0, 104, ['Dm', 'Bb', 'Gm', 'A'], .2, motif_every=99)
    b = 60 / 104
    for k in range(int((83.0 - 80.2) / b)): put(m, 80.2 + k * b, L.kick(.16 if k % 2 == 0 else .1))
    put(m, 80.2, L.pad([hz('D2'), hz('A2')], 2.8, .04, 500, att=.4, rel=.3))
    # 83.0 - 86.6 the wind trade: a swell, the motif on bells rising with the papers, home to D at "rüzgâr ticareti"
    put(m, 83.0, L.pad([hz('D3'), hz('F3'), hz('A3'), hz('C4')], 2.4, .05, 2200, att=1.4, rel=.4))
    for k, n in enumerate(MOTIF): put(m, 83.15 + k * .34, L.bell(hz(n) * 2, 1.6, .45))
    put(m, 84.45, L.boom(2.2, 58, 30, .45)); put(m, 84.45, L.piano(hz('D3'), 2.3, .9)); put(m, 84.45, L.piano(hz('A3'), 2.3, .7))
    put(m, 84.45, L.pad([hz('D2'), hz('A2'), hz('F3')], 2.1, .05, 800, att=.05, rel=1.2)); put(m, 85.4, L.bell(hz('D6'), 1.2, .3))
    m[int(85.9 * L.SR):] *= np.linspace(1, 0, len(m) - int(85.9 * L.SR)) ** 2     # the last .7 s fades out
    return m * 1.0
